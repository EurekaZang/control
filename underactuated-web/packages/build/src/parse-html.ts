import * as cheerio from 'cheerio';
import type { Element } from 'domhandler';
import type {
  Chapter,
  Section,
  ContentBlock,
  ReferenceEntry,
} from '@underactuated/shared';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function extractYouTubeId(src: string): string {
  const match = src.match(/youtube\.com\/embed\/([^?&]+)/);
  return match ? match[1] : '';
}

function parseSection($: cheerio.CheerioAPI, el: Element): Section {
  const $el = $(el);
  const title = $el.children('h1').first().text().trim();
  const id = slugify(title);

  const content: ContentBlock[] = [];
  const subsections: Section[] = [];

  $el.children().each((_, child) => {
    const $child = $(child);
    const tagName = child.type === 'tag' ? (child as any).tagName : '';

    if (tagName === 'h1') return;

    if (tagName === 'subsection') {
      subsections.push(parseSection($, child));
      return;
    }

    if (tagName === 'p') {
      const html = $child.html() || '';
      if (html.trim()) {
        content.push({ type: 'paragraph', en: html, zh: '' });
      }
      return;
    }

    if (tagName === 'figure') {
      const iframe = $child.find('iframe[src*="youtube.com/embed"]');
      if (iframe.length > 0) {
        const src = iframe.first().attr('src') || '';
        const videoId = extractYouTubeId(src);
        const caption = $child.find('figcaption').text().trim();
        content.push({
          type: 'youtube',
          videoId,
          caption: caption ? { en: caption, zh: '' } : undefined,
        });
        return;
      }

      const img = $child.find('img');
      if (img.length > 0) {
        const src = img.attr('src') || '';
        const width = img.attr('width') || undefined;
        const caption = $child.find('figcaption').text().trim();
        const figId = $child.attr('id') || undefined;
        content.push({
          type: 'image',
          src,
          width,
          caption: caption ? { en: caption, zh: '' } : undefined,
          id: figId,
        });
      }
      return;
    }

    if (tagName === 'pre' || tagName === 'code') {
      const source = $child.text();
      content.push({ type: 'code', language: 'unknown', source });
      return;
    }
  });

  // Extract elib references
  const sectionHtml = $el.html() || '';
  const elibRegex = /<elib>([^<]+)<\/elib>/g;
  let elibMatch;
  while ((elibMatch = elibRegex.exec(sectionHtml)) !== null) {
    content.push({ type: 'reference', key: elibMatch[1] });
  }

  // Extract drake references
  if (sectionHtml.includes('<drake></drake>')) {
    content.push({ type: 'drake' });
  }

  const result: Section = {
    id,
    title: { en: title, zh: '' },
    content,
  };

  if (subsections.length > 0) {
    result.subsections = subsections;
  }

  return result;
}

function parseReferences($: cheerio.CheerioAPI): ReferenceEntry[] {
  const refs: ReferenceEntry[] = [];

  $('#references li').each((_, li) => {
    const $li = $(li);
    const id = $li.attr('id') || '';
    const author = $li.find('.author').text().trim();
    const title = $li.find('.title').text().trim();
    const publisher = $li.find('.publisher').text().trim() || undefined;
    const year = $li.find('.year').text().trim();

    if (id) {
      refs.push({ id, author, title, publisher, year });
    }
  });

  return refs;
}

export function parseChapterHtml(chapterId: string, html: string): Chapter {
  const $ = cheerio.load(html);

  const chapterTitle = $('chapter h1').first().text().trim();

  const sections: Section[] = [];
  $('chapter > section').each((_, sectionEl) => {
    sections.push(parseSection($, sectionEl));
  });

  const references = parseReferences($);

  return {
    id: chapterId,
    title: { en: chapterTitle, zh: '' },
    sections,
    references,
  };
}

export function parseChaptersIndex(
  chaptersJson: string
): { chapterIds: string[]; parts: Record<string, string> } {
  const data = JSON.parse(chaptersJson);
  return {
    chapterIds: data.chapter_ids || [],
    parts: data.parts || {},
  };
}
