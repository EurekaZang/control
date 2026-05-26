export interface LocalizedText {
  en: string;
  zh: string;
}

export interface ParagraphBlock {
  type: 'paragraph';
  en: string;
  zh: string;
}

export interface MathBlock {
  type: 'math';
  latex: string;
}

export interface ImageBlock {
  type: 'image';
  src: string;
  width?: string;
  caption?: LocalizedText;
  id?: string;
}

export interface YouTubeBlock {
  type: 'youtube';
  videoId: string;
  caption?: LocalizedText;
}

export interface CodeBlock {
  type: 'code';
  language: string;
  source: string;
}

export interface ReferenceBlock {
  type: 'reference';
  key: string;
  title?: LocalizedText;
}

export interface DrakeBlock {
  type: 'drake';
}

export type ContentBlock =
  | ParagraphBlock
  | MathBlock
  | ImageBlock
  | YouTubeBlock
  | CodeBlock
  | ReferenceBlock
  | DrakeBlock;

export interface Section {
  id: string;
  title: LocalizedText;
  content: ContentBlock[];
  subsections?: Section[];
}

export interface ReferenceEntry {
  id: string;
  author: string;
  title: string;
  publisher?: string;
  year: string;
}

export interface Chapter {
  id: string;
  title: LocalizedText;
  sections: Section[];
  references: ReferenceEntry[];
}

export interface ChapterMeta {
  id: string;
  title: LocalizedText;
}

export interface ChaptersIndex {
  chapterIds: string[];
  parts: Record<string, string>;
  chapters: ChapterMeta[];
}

export interface SearchDocument {
  id: string;
  chapterId: string;
  sectionId: string;
  title: string;
  content: string;
}

export interface SearchResult {
  chapterId: string;
  sectionId: string;
  title: string;
  snippet: string;
}

export type Language = 'en' | 'zh';
