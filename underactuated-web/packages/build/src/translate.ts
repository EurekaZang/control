import { readFileSync, writeFileSync, existsSync } from 'fs';
import { createHash } from 'crypto';
import type { Chapter, ContentBlock, Section } from '@underactuated/shared';

interface TranslationCache {
  [hash: string]: string;
}

function computeHash(text: string): string {
  return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

export function needsTranslation(block: ContentBlock): boolean {
  if (block.type === 'math' || block.type === 'code' || block.type === 'drake') {
    return false;
  }
  if (block.type === 'paragraph') {
    return !block.zh;
  }
  if (block.type === 'image' || block.type === 'youtube') {
    return !!block.caption && !block.caption.zh;
  }
  if (block.type === 'reference') {
    return !!block.title && !block.title.zh;
  }
  if (block.type === 'custom') {
    if (block.title && !block.title.zh) {
      return true;
    }
    return block.content.some(needsTranslation);
  }
  return false;
}

export function buildTranslationPrompt(
  text: string,
  glossary: Record<string, string>,
  chapterTitle: string,
  sectionTitle: string
): string {
  const glossaryLines = Object.entries(glossary)
    .map(([en, zh]) => `  ${en} -> ${zh}`)
    .join('\n');

  return `你是一名机器人学和控制理论领域的专业翻译。请将以下英文内容翻译为中文。

要求：
1. 专业术语首次出现时用"中文（English）"格式标注，后续直接使用中文
2. 保持数学公式原样不翻译（$...$ 和 $$...$$ 标记的内容）
3. 保持 HTML 标签原样不翻译
4. 保持代码原样不翻译
5. 术语表：
${glossaryLines}
6. 上下文：${chapterTitle} - ${sectionTitle}

原文：
${text}

请只返回翻译后的中文内容，不要添加解释。`;
}

interface LLMConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
  concurrency?: number;
}

async function parallelMap<T, R>(
  items: T[],
  fn: (item: T) => Promise<R>,
  concurrency: number,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const i = index++;
      results[i] = await fn(items[i]);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

async function callLLM(prompt: string, config: LLMConfig): Promise<string> {
  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    throw new Error(`LLM API error: ${response.status} ${await response.text()}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error(`Unexpected LLM response shape: ${JSON.stringify(data).slice(0, 200)}`);
  }
  return content.trim();
}

async function translateText(
  text: string,
  glossary: Record<string, string>,
  chapterTitle: string,
  sectionTitle: string,
  config: LLMConfig,
  cache: TranslationCache
): Promise<string> {
  const hash = computeHash(text);
  if (cache[hash]) {
    return cache[hash];
  }

  const prompt = buildTranslationPrompt(text, glossary, chapterTitle, sectionTitle);
  const translated = await callLLM(prompt, config);
  cache[hash] = translated;
  return translated;
}

async function translateBlock(
  block: ContentBlock,
  glossary: Record<string, string>,
  chapterTitle: string,
  sectionTitle: string,
  config: LLMConfig,
  cache: TranslationCache
): Promise<void> {
  if (block.type === 'paragraph') {
    block.zh = await translateText(block.en, glossary, chapterTitle, sectionTitle, config, cache);
  } else if ((block.type === 'image' || block.type === 'youtube') && block.caption) {
    block.caption.zh = await translateText(block.caption.en, glossary, chapterTitle, sectionTitle, config, cache);
  } else if (block.type === 'reference' && block.title) {
    block.title.zh = await translateText(block.title.en, glossary, chapterTitle, sectionTitle, config, cache);
  } else if (block.type === 'custom') {
    if (block.title && !block.title.zh) {
      block.title.zh = await translateText(block.title.en, glossary, chapterTitle, sectionTitle, config, cache);
    }
    const concurrency = config.concurrency ?? 5;
    const translatableInner = block.content.filter(needsTranslation);
    await parallelMap(
      translatableInner,
      (inner) => translateBlock(inner, glossary, chapterTitle, sectionTitle, config, cache),
      concurrency
    );
  }
}

async function translateSection(
  section: Section,
  glossary: Record<string, string>,
  chapterTitle: string,
  config: LLMConfig,
  cache: TranslationCache
): Promise<void> {
  if (!section.title.zh) {
    section.title.zh = await translateText(
      section.title.en,
      glossary,
      chapterTitle,
      section.title.en,
      config,
      cache
    );
  }

  const translatable = section.content.filter(needsTranslation);
  const concurrency = config.concurrency ?? 5;
  await parallelMap(
    translatable,
    (block) => translateBlock(block, glossary, chapterTitle, section.title.en, config, cache),
    concurrency
  );

  if (section.subsections) {
    await parallelMap(
      section.subsections,
      (sub) => translateSection(sub, glossary, chapterTitle, config, cache),
      concurrency,
    );
  }
}

export async function translateChapter(
  chapter: Chapter,
  glossary: Record<string, string>,
  config: LLMConfig,
  cachePath: string
): Promise<void> {
  let cache: TranslationCache = {};
  if (existsSync(cachePath)) {
    try {
      cache = JSON.parse(readFileSync(cachePath, 'utf-8'));
    } catch (e) {
      console.warn(`Warning: cache file ${cachePath} has invalid JSON, starting with empty cache`, e);
      cache = {};
    }
  }

  if (!chapter.title.zh) {
    chapter.title.zh = await translateText(
      chapter.title.en,
      glossary,
      chapter.title.en,
      '',
      config,
      cache
    );
  }

  for (const section of chapter.sections) {
    await translateSection(section, glossary, chapter.title.en, config, cache);
    writeFileSync(cachePath, JSON.stringify(cache, null, 2));
  }
}

export function loadGlossary(path: string): Record<string, string> {
  try {
    return JSON.parse(readFileSync(path, 'utf-8'));
  } catch (e) {
    throw new Error(`Failed to load glossary from ${path}: ${e instanceof Error ? e.message : e}`);
  }
}
