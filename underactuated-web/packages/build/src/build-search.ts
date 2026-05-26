import { writeFileSync } from 'fs';
import type {
  Chapter,
  Section,
  ContentBlock,
  SearchDocument,
} from '@underactuated/shared';

function extractText(blocks: ContentBlock[], lang: 'en' | 'zh'): string {
  const parts: string[] = [];
  for (const block of blocks) {
    if (block.type === 'paragraph') {
      const text = (block[lang] || block.en).replace(/<[^>]+>/g, ' ').trim();
      if (text) parts.push(text);
    } else if (block.type === 'math') {
      parts.push(block.latex.replace(/\$/g, ''));
    } else if (
      (block.type === 'image' || block.type === 'youtube') &&
      block.caption
    ) {
      const caption = block.caption[lang] || block.caption.en;
      if (caption) parts.push(caption);
    }
  }
  return parts.join(' ');
}

function flattenSections(
  sections: Section[],
  chapterId: string,
  lang: 'en' | 'zh',
): SearchDocument[] {
  const docs: SearchDocument[] = [];

  for (const section of sections) {
    const title = section.title[lang] || section.title.en;
    const content = extractText(section.content, lang);

    if (title || content) {
      docs.push({
        id: `${chapterId}:${section.id}`,
        chapterId,
        sectionId: section.id,
        title,
        content,
      });
    }

    if (section.subsections) {
      docs.push(...flattenSections(section.subsections, chapterId, lang));
    }
  }

  return docs;
}

export async function buildSearchIndex(
  chapters: Chapter[],
  outputDir: string,
): Promise<void> {
  const enDocs: SearchDocument[] = [];
  for (const chapter of chapters) {
    enDocs.push(...flattenSections(chapter.sections, chapter.id, 'en'));
  }

  const zhDocs: SearchDocument[] = [];
  for (const chapter of chapters) {
    zhDocs.push(...flattenSections(chapter.sections, chapter.id, 'zh'));
  }

  const enIndex = enDocs.map((doc) => ({
    id: doc.id,
    chapterId: doc.chapterId,
    sectionId: doc.sectionId,
    title: doc.title,
    content: doc.content,
  }));

  const zhIndex = zhDocs.map((doc) => ({
    id: doc.id,
    chapterId: doc.chapterId,
    sectionId: doc.sectionId,
    title: doc.title,
    content: doc.content,
  }));

  writeFileSync(`${outputDir}/search-index-en.json`, JSON.stringify(enIndex));
  writeFileSync(`${outputDir}/search-index-zh.json`, JSON.stringify(zhIndex));

  console.log(
    `Search index built: ${enDocs.length} EN docs, ${zhDocs.length} ZH docs`,
  );
}
