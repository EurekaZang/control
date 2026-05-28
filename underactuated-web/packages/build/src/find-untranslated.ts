import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, resolve } from 'path';
import { createHash } from 'crypto';
import type { Chapter, ContentBlock, Section } from '@underactuated/shared';

function computeHash(text: string): string {
  return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

interface TranslationCache {
  [hash: string]: string;
}

const dataDir = resolve(process.cwd(), 'data');
const cachePath = join(dataDir, 'translation-cache.json');
let cache: TranslationCache = {};

if (existsSync(cachePath)) {
  cache = JSON.parse(readFileSync(cachePath, 'utf-8'));
}

const enDir = join(dataDir, 'en');
if (!existsSync(join(enDir, 'chapters.json'))) {
  console.error('Run parse first!');
  process.exit(1);
}

const indexJson = readFileSync(join(enDir, 'chapters.json'), 'utf-8');
const index = JSON.parse(indexJson);
const chapters: Chapter[] = [];
for (const meta of index.chapters) {
  const path = join(enDir, `${meta.id}.json`);
  if (existsSync(path)) {
    chapters.push(JSON.parse(readFileSync(path, 'utf-8')));
  }
}

interface UntranslatedItem {
  hash: string;
  en: string;
  chapterId: string;
  chapterTitle: string;
  sectionTitle: string;
  type: string;
}

const untranslated: UntranslatedItem[] = [];

function checkText(text: string, chapterId: string, chapterTitle: string, sectionTitle: string, type: string) {
  const hash = computeHash(text);
  if (!cache[hash]) {
    untranslated.push({
      hash,
      en: text,
      chapterId,
      chapterTitle,
      sectionTitle,
      type
    });
  }
}

function checkBlock(block: ContentBlock, chapterId: string, chapterTitle: string, sectionTitle: string) {
  if (block.type === 'paragraph') {
    checkText(block.en, chapterId, chapterTitle, sectionTitle, 'paragraph');
  } else if ((block.type === 'image' || block.type === 'youtube') && block.caption) {
    checkText(block.caption.en, chapterId, chapterTitle, sectionTitle, 'caption');
  } else if (block.type === 'reference' && block.title) {
    checkText(block.title.en, chapterId, chapterTitle, sectionTitle, 'reference');
  } else if (block.type === 'custom') {
    if (block.title) {
      checkText(block.title.en, chapterId, chapterTitle, sectionTitle, 'custom-title');
    }
    for (const inner of block.content) {
      checkBlock(inner, chapterId, chapterTitle, sectionTitle);
    }
  }
}

function checkSection(section: Section, chapterId: string, chapterTitle: string) {
  checkText(section.title.en, chapterId, chapterTitle, section.title.en, 'section-title');
  for (const block of section.content) {
    checkBlock(block, chapterId, chapterTitle, section.title.en);
  }
  if (section.subsections) {
    for (const sub of section.subsections) {
      checkSection(sub, chapterId, chapterTitle);
    }
  }
}

for (const chapter of chapters) {
  checkText(chapter.title.en, chapter.id, chapter.title.en, '', 'chapter-title');
  for (const section of chapter.sections) {
    checkSection(section, chapter.id, chapter.title.en);
  }
}

console.log(`Found ${untranslated.length} untranslated items.`);
writeFileSync(join(dataDir, 'untranslated.json'), JSON.stringify(untranslated, null, 2));
console.log('Saved to data/untranslated.json');
