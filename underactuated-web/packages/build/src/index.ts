import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, resolve } from 'path';
import { config as loadEnv } from 'dotenv';
import { parseChapterHtml } from './parse-html.js';
import { translateChapter, loadGlossary } from './translate.js';
import { buildSearchIndex } from './build-search.js';
import { copyAssets } from './copy-assets.js';
import type { Chapter, ChaptersIndex } from '@underactuated/shared';

loadEnv({ path: resolve(process.cwd(), '.env') });

function getDataDir(): string {
  return resolve(process.cwd(), 'data');
}

function loadParsedChapters(dataDir: string): Chapter[] {
  const enDir = join(dataDir, 'en');
  if (!existsSync(enDir)) {
    throw new Error('No parsed chapters found. Run "parse" first.');
  }
  const indexJson = readFileSync(join(enDir, 'chapters.json'), 'utf-8');
  const index: ChaptersIndex = JSON.parse(indexJson);
  const chapters: Chapter[] = [];
  for (const meta of index.chapters) {
    const path = join(enDir, `${meta.id}.json`);
    if (existsSync(path)) {
      chapters.push(JSON.parse(readFileSync(path, 'utf-8')));
    }
  }
  return chapters;
}

function getSourceDir(): string {
  const envDir = process.env.SOURCE_DIR || '../underactuated';
  return resolve(process.cwd(), envDir);
}

async function parseAllChapters(): Promise<Chapter[]> {
  const sourceDir = getSourceDir();
  const dataDir = getDataDir();
  const chaptersJsonPath = join(sourceDir, 'book', 'chapters.json');

  if (!existsSync(chaptersJsonPath)) {
    throw new Error(`chapters.json not found at ${chaptersJsonPath}`);
  }

  const chaptersJsonRaw = readFileSync(chaptersJsonPath, 'utf-8');
  const chaptersJson = JSON.parse(chaptersJsonRaw);
  const chapterIds: string[] = chaptersJson.chapter_ids || [];
  const draftIds = new Set(chaptersJson.draft_chapter_ids || []);
  const activeChapterIds = chapterIds.filter((id) => !draftIds.has(id));

  const chapters: Chapter[] = [];

  for (const chapterId of activeChapterIds) {
    const htmlPath = join(sourceDir, 'book', `${chapterId}.html`);
    if (!existsSync(htmlPath)) {
      console.warn(`Chapter HTML not found: ${htmlPath}, skipping`);
      continue;
    }

    const html = readFileSync(htmlPath, 'utf-8');
    const chapter = parseChapterHtml(chapterId, html);
    chapters.push(chapter);
    console.log(`Parsed: ${chapterId} — ${chapter.title.en}`);
  }

  mkdirSync(join(dataDir, 'en'), { recursive: true });
  mkdirSync(join(dataDir, 'ch'), { recursive: true });

  return chapters;
}

async function translateAllChapters(chapters: Chapter[]): Promise<void> {
  const glossaryPath = join(process.cwd(), 'glossary.json');
  if (!existsSync(glossaryPath)) {
    console.warn('glossary.json not found, skipping translation');
    return;
  }

  const glossary = loadGlossary(glossaryPath);
  const apiKey = process.env.LLM_API_KEY;
  const baseUrl = process.env.LLM_BASE_URL || 'https://api.deepseek.com';
  const model = process.env.LLM_MODEL || 'deepseek-v4-pro';
  const concurrency = parseInt(process.env.TRANSLATE_CONCURRENCY || '5', 10);

  if (!apiKey) {
    console.warn('LLM_API_KEY not set, skipping translation');
    return;
  }

  const cachePath = join(getDataDir(), 'translation-cache.json');

  for (const chapter of chapters) {
    console.log(`Translating: ${chapter.id}...`);
    await translateChapter(
      chapter,
      glossary,
      { apiKey, baseUrl, model, concurrency },
      cachePath,
    );
    console.log(`Translated: ${chapter.id}`);
  }
}

const PARTS_ZH: Record<string, string> = {
  'Model Systems': '模型系统',
  'Nonlinear Planning and Control': '非线性规划与控制',
  'Estimation and Learning': '估计与学习',
  'Appendix': '附录',
};

function writeChaptersIndex(chapters: Chapter[]): void {
  const dataDir = getDataDir();
  const sourceDir = getSourceDir();
  const chaptersJsonPath = join(sourceDir, 'book', 'chapters.json');
  const chaptersJson = JSON.parse(readFileSync(chaptersJsonPath, 'utf-8'));
  const chapterIds: string[] = chaptersJson.chapter_ids || [];
  const draftIds = new Set(chaptersJson.draft_chapter_ids || []);
  const activeChapterIds = chapterIds.filter((id) => !draftIds.has(id));
  const rawParts: Record<string, string> = chaptersJson.parts || {};

  const parts: Record<string, { en: string; zh: string }> = {};
  for (const [firstId, enName] of Object.entries(rawParts)) {
    parts[firstId] = { en: enName, zh: PARTS_ZH[enName] || enName };
  }

  const chaptersIndex: ChaptersIndex = {
    chapterIds: activeChapterIds,
    parts,
    chapters: chapters.map((c) => ({ id: c.id, title: c.title })),
  };

  writeFileSync(
    join(dataDir, 'en', 'chapters.json'),
    JSON.stringify(chaptersIndex, null, 2),
  );
  writeFileSync(
    join(dataDir, 'ch', 'chapters.json'),
    JSON.stringify(chaptersIndex, null, 2),
  );
  console.log('Wrote chapters.json index');
}

function writeChapterFiles(chapters: Chapter[]): void {
  const dataDir = getDataDir();

  for (const chapter of chapters) {
    writeFileSync(
      join(dataDir, 'en', `${chapter.id}.json`),
      JSON.stringify(chapter, null, 2),
    );
    writeFileSync(
      join(dataDir, 'ch', `${chapter.id}.json`),
      JSON.stringify(chapter, null, 2),
    );
  }

  console.log(`Wrote ${chapters.length} chapter files to data/en/ and data/ch/`);
}

async function main() {
  const command = process.argv[2] || 'all';
  const dataDir = getDataDir();
  mkdirSync(dataDir, { recursive: true });

  switch (command) {
    case 'parse': {
      const chapters = await parseAllChapters();
      writeChapterFiles(chapters);
      writeChaptersIndex(chapters);
      copyAssets(getSourceDir(), dataDir);
      break;
    }
    case 'translate': {
      const chapters = loadParsedChapters(dataDir);
      await translateAllChapters(chapters);
      writeChapterFiles(chapters);
      writeChaptersIndex(chapters);
      break;
    }
    case 'search': {
      const chapters = loadParsedChapters(dataDir);
      await buildSearchIndex(chapters, dataDir);
      break;
    }
    case 'all': {
      const chapters = await parseAllChapters();
      copyAssets(getSourceDir(), dataDir);
      await translateAllChapters(chapters);
      writeChapterFiles(chapters);
      writeChaptersIndex(chapters);
      await buildSearchIndex(chapters, dataDir);
      break;
    }
    default:
      console.error(
        `Unknown command: ${command}. Use: parse, translate, search, all`,
      );
      process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
