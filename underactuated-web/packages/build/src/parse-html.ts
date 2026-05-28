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

function parseInnerContent(
  $: cheerio.CheerioAPI,
  $el: cheerio.Cheerio<Element>,
): ContentBlock[] {
  const content: ContentBlock[] = [];
  let inlineHtmlBuffer = '';

  const flushInlineBuffer = () => {
    if (inlineHtmlBuffer.trim()) {
      content.push({
        type: 'paragraph',
        en: inlineHtmlBuffer.trim(),
        zh: '',
      });
      inlineHtmlBuffer = '';
    }
  };

  $el.contents().each((_, node: any) => {
    const $node = $(node);
    const tagName = node.type === 'tag' ? (node as any).tagName : '';

    if (tagName === 'h1') {
      return;
    }

    if (tagName === 'p') {
      flushInlineBuffer();
      const html = $node.html() || '';
      if (html.trim()) {
        content.push({ type: 'paragraph', en: html, zh: '' });
      }
      return;
    }

    if (tagName === 'figure') {
      flushInlineBuffer();
      const iframe = $node.find('iframe[src*="youtube.com/embed"]');
      if (iframe.length > 0) {
        const src = iframe.first().attr('src') || '';
        const videoId = extractYouTubeId(src);
        const caption = $node.find('figcaption').text().trim();
        content.push({
          type: 'youtube',
          videoId,
          caption: caption ? { en: caption, zh: '' } : undefined,
        });
        return;
      }

      const img = $node.find('img');
      if (img.length > 0) {
        const src = img.attr('src') || '';
        const width = img.attr('width') || undefined;
        const caption = $node.find('figcaption').text().trim();
        const figId = $node.attr('id') || undefined;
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
      flushInlineBuffer();
      const source = $node.text();
      content.push({ type: 'code', language: 'unknown', source });
      return;
    }

    // Accumulate other elements (text nodes, inline elements)
    if (tagName === 'sidenote') {
      const html = $node.html() || '';
      if (html.trim()) {
        inlineHtmlBuffer += `<aside class="sidenote">${html}</aside>`;
      }
    } else {
      inlineHtmlBuffer += $.html(node);
    }
  });

  flushInlineBuffer();

  // References and drake elements are pre-processed and transformed inline

  return content;
}

const CUSTOM_BLOCK_TAGS = ['definition', 'example', 'exercise', 'theorem'];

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

    if (CUSTOM_BLOCK_TAGS.includes(tagName)) {
      const blockTitle = $child.children('h1').first().text().trim();
      const blockId = $child.attr('id') || (blockTitle ? slugify(blockTitle) : undefined);
      const innerContent = parseInnerContent($, $child);
      content.push({
        type: 'custom',
        label: tagName,
        title: { en: blockTitle, zh: '' },
        content: innerContent,
        id: blockId,
      });
      return;
    }

    if (tagName === 'sidenote') {
      const html = $child.html() || '';
      if (html.trim()) {
        content.push({ type: 'paragraph', en: `<aside class="sidenote">${html}</aside>`, zh: '' });
      }
      return;
    }

    if (tagName === 'todo') return;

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

  // References and drake elements are pre-processed and transformed inline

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
  // Pre-process raw html to replace notebook_link script tags
  const notebookLinkRegex = /<script>\s*document\.write\(\s*notebook_link\(([^)]+)\)\s*\)\s*<\/script>/g;
  html = html.replace(notebookLinkRegex, (match, argsStr) => {
    const matches = [...argsStr.matchAll(/['"]([^'"]+)['"]/g)];
    const args = matches.map(m => m[1]);
    let chapter = args[0] || '';
    let notebook = '';
    let linkText = '';
    if (argsStr.includes('notebook=')) {
      const nbMatch = argsStr.match(/notebook\s*=\s*['"]([^'"]+)['"]/);
      if (nbMatch) notebook = nbMatch[1];
    }
    if (argsStr.includes('link_text=')) {
      const ltMatch = argsStr.match(/link_text\s*=\s*['"]([^'"]+)['"]/);
      if (ltMatch) linkText = ltMatch[1];
    }
    if (!notebook) {
      notebook = args[1] && !argsStr.includes('link_text=') && !argsStr.includes('notebook=') ? args[1] : '';
    }
    if (!linkText) {
      if (args.length >= 3) {
        linkText = args[2];
      }
    }
    const nb = notebook || chapter;
    const text = linkText || `${nb} notebook`;
    const colabUrl = `https://colab.research.google.com/github/RussTedrake/underactuated/blob/master/book/${chapter}/${nb}.ipynb`;
    return `<a href="${colabUrl}" target="_blank" rel="noopener noreferrer" class="notebook-link">${text}</a>`;
  });

  const $ = cheerio.load(html);

  // Transform <elib> tags to <a> links
  $('elib').each((_, elib) => {
    const $elib = $(elib);
    const key = $elib.text().trim();
    const part = $elib.attr('part');
    const linkText = part ? `[${key}, ${part}]` : `[${key}]`;
    $elib.replaceWith(`<a href="#ref-${key}" class="citation">${linkText}</a>`);
  });

  // Transform <drake> tags to <a> links
  $('drake').each((_, drake) => {
    $(drake).replaceWith('<a style="font-variant:small-caps; text-decoration:none;" href="http://drake.mit.edu" target="_blank" rel="noopener noreferrer">Drake</a>');
  });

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
