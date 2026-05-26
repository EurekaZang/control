import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, resolve } from 'path';
import { parseChapterHtml, parseChaptersIndex } from './parse-html.js';
import { translateChapter, loadGlossary } from './translate.js';
import { buildSearchIndex } from './build-search.js';
import { copyAssets } from './copy-assets.js';
import type { Chapter, ChaptersIndex } from '@underactuated/shared';

function getDataDir(): string {
  return resolve(process.cwd(), 'data');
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

  const { chapterIds } = parseChaptersIndex(
    readFileSync(chaptersJsonPath, 'utf-8'),
  );

  const chaptersJson = JSON.parse(readFileSync(chaptersJsonPath, 'utf-8'));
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

  const chaptersIndex: ChaptersIndex = {
    chapterIds: activeChapterIds,
    parts: chaptersJson.parts || {},
    chapters: chapters.map((c) => ({ id: c.id, title: c.title })),
  };

  mkdirSync(join(dataDir, 'en'), { recursive: true });
  mkdirSync(join(dataDir, 'ch'), { recursive: true });

  writeFileSync(
    join(dataDir, 'en', 'chapters.json'),
    JSON.stringify(chaptersIndex, null, 2),
  );
  writeFileSync(
    join(dataDir, 'ch', 'chapters.json'),
    JSON.stringify(chaptersIndex, null, 2),
  );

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
  const baseUrl = process.env.LLM_BASE_URL || 'https://api.openai.com/v1';
  const model = process.env.LLM_MODEL || 'gpt-4o';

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
      { apiKey, baseUrl, model },
      cachePath,
    );
    console.log(`Translated: ${chapter.id}`);
  }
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
      copyAssets(getSourceDir(), dataDir);
      break;
    }
    case 'translate': {
      const enDir = join(dataDir, 'en');
      if (!existsSync(enDir)) {
        console.error('No parsed chapters found. Run "parse" first.');
        process.exit(1);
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
      await translateAllChapters(chapters);
      writeChapterFiles(chapters);
      break;
    }
    case 'search': {
      const enDir = join(dataDir, 'en');
      if (!existsSync(enDir)) {
        console.error('No parsed chapters found. Run "parse" first.');
        process.exit(1);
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
      await buildSearchIndex(chapters, dataDir);
      break;
    }
    case 'all': {
      const chapters = await parseAllChapters();
      copyAssets(getSourceDir(), dataDir);
      await translateAllChapters(chapters);
      writeChapterFiles(chapters);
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
