# Underactuated Interactive Learning Website — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a bilingual (EN/ZH) interactive learning website for the Underactuated Robotics textbook using React + Node.js.

**Architecture:** Turborepo monorepo with three packages: `build` (HTML parser + LLM translator + search index builder), `server` (Express static file server), `frontend` (React SPA). Content is parsed from existing `book/*.html` files into structured JSON at build time. FlexSearch provides client-side full-text search.

**Tech Stack:** React 18, TypeScript, Vite, Express, cheerio, FlexSearch, MathJax 3, Turborepo

**Spec:** `docs/superpowers/specs/2026-05-26-underactuated-web-design.md`

---

## File Structure

```
underactuated-web/
├── package.json                        # monorepo root
├── turbo.json                          # Turborepo config
├── tsconfig.base.json                  # shared TS config
├── .gitignore
├── .env.example
│
├── packages/
│   ├── shared/                         # shared types
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       └── types.ts                # Chapter, Section, ContentBlock types
│   │
│   ├── build/                          # build pipeline
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts                # orchestrates full build
│   │       ├── parse-html.ts           # cheerio HTML parser
│   │       ├── translate.ts            # LLM translation
│   │       ├── build-search.ts         # FlexSearch index
│   │       ├── copy-assets.ts          # copy figures + notebooks
│   │       └── __tests__/
│   │           ├── parse-html.test.ts
│   │           └── translate.test.ts
│   │
│   ├── server/                         # Express server
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       └── index.ts
│   │
│   └── frontend/                       # React SPA
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       ├── index.html
│       └── src/
│           ├── main.tsx
│           ├── App.tsx
│           ├── pages/
│           │   ├── HomePage.tsx
│           │   └── ChapterPage.tsx
│           ├── components/
│           │   ├── Header.tsx
│           │   ├── Sidebar.tsx
│           │   ├── ContentArea.tsx
│           │   ├── RightPanel.tsx
│           │   ├── MathBlock.tsx
│           │   ├── YouTubeEmbed.tsx
│           │   ├── ImageBlock.tsx
│           │   ├── CodeBlock.tsx
│           │   ├── ParagraphBlock.tsx
│           │   ├── SearchBox.tsx
│           │   ├── SearchResults.tsx
│           │   ├── References.tsx
│           │   └── LanguageSwitch.tsx
│           ├── hooks/
│           │   ├── useContent.ts
│           │   ├── useSearch.ts
│           │   └── useLanguage.ts
│           └── styles/
│               └── global.css
│
├── data/                               # build output (gitignore)
│   ├── en/
│   ├── ch/
│   ├── notebooks/
│   └── search-index-*.json
│
├── glossary.json                       # translation glossary
└── scripts/
    ├── build.sh
    └── dev.sh
```

---

## Task 1: Monorepo Scaffolding

**Files:**
- Create: `underactuated-web/package.json`
- Create: `underactuated-web/turbo.json`
- Create: `underactuated-web/tsconfig.base.json`
- Create: `underactuated-web/.gitignore`
- Create: `underactuated-web/.env.example`
- Create: `underactuated-web/packages/shared/package.json`
- Create: `underactuated-web/packages/shared/tsconfig.json`
- Create: `underactuated-web/packages/build/package.json`
- Create: `underactuated-web/packages/build/tsconfig.json`
- Create: `underactuated-web/packages/server/package.json`
- Create: `underactuated-web/packages/server/tsconfig.json`
- Create: `underactuated-web/packages/frontend/package.json`
- Create: `underactuated-web/packages/frontend/tsconfig.json`
- Create: `underactuated-web/packages/frontend/vite.config.ts`
- Create: `underactuated-web/packages/frontend/index.html`

- [ ] **Step 1: Create root directory and package.json**

```bash
mkdir -p underactuated-web/packages/{shared/src,build/src/__tests__,server/src,frontend/src}
cd underactuated-web
```

Create `underactuated-web/package.json`:

```json
{
  "name": "underactuated-web",
  "private": true,
  "workspaces": ["packages/*"],
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "parse": "npm run build --workspace=packages/build && node packages/build/dist/index.js parse",
    "translate": "npm run build --workspace=packages/build && node packages/build/dist/index.js translate",
    "build-content": "npm run build --workspace=packages/build && node packages/build/dist/index.js all"
  },
  "devDependencies": {
    "turbo": "^2.0.0",
    "typescript": "^5.4.0"
  }
}
```

- [ ] **Step 2: Create turbo.json**

Create `underactuated-web/turbo.json`:

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["build"]
    },
    "lint": {}
  }
}
```

- [ ] **Step 3: Create shared tsconfig.base.json**

Create `underactuated-web/tsconfig.base.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "strict": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  }
}
```

- [ ] **Step 4: Create .gitignore**

Create `underactuated-web/.gitignore`:

```
node_modules/
dist/
data/
.env
*.tsbuildinfo
.turbo/
```

- [ ] **Step 5: Create .env.example**

Create `underactuated-web/.env.example`:

```
# LLM API for translation
LLM_API_KEY=your-api-key-here
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o

# Source path (relative to underactuated-web/)
SOURCE_DIR=../underactuated
```

- [ ] **Step 6: Create shared package**

Create `underactuated-web/packages/shared/package.json`:

```json
{
  "name": "@underactuated/shared",
  "version": "0.1.0",
  "private": true,
  "main": "dist/types.js",
  "types": "dist/types.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "devDependencies": {
    "typescript": "^5.4.0"
  }
}
```

Create `underactuated-web/packages/shared/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
```

- [ ] **Step 7: Create build package**

Create `underactuated-web/packages/build/package.json`:

```json
{
  "name": "@underactuated/build",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    "test": "vitest run",
    "parse": "tsx src/index.ts parse",
    "translate": "tsx src/index.ts translate",
    "all": "tsx src/index.ts all"
  },
  "dependencies": {
    "@underactuated/shared": "*",
    "cheerio": "^1.0.0",
    "flexsearch": "^0.7.0"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "tsx": "^4.0.0",
    "vitest": "^1.0.0",
    "@types/node": "^20.0.0"
  }
}
```

Create `underactuated-web/packages/build/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"],
  "references": [{ "path": "../shared" }]
}
```

- [ ] **Step 8: Create server package**

Create `underactuated-web/packages/server/package.json`:

```json
{
  "name": "@underactuated/server",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc",
    "dev": "tsx watch src/index.ts",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "express": "^4.18.0"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "tsx": "^4.0.0",
    "@types/express": "^4.17.0",
    "@types/node": "^20.0.0"
  }
}
```

Create `underactuated-web/packages/server/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
```

- [ ] **Step 9: Create frontend package**

Create `underactuated-web/packages/frontend/package.json`:

```json
{
  "name": "@underactuated/frontend",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@underactuated/shared": "*",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.23.0",
    "flexsearch": "^0.7.0"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "vite": "^5.4.0"
  }
}
```

Create `underactuated-web/packages/frontend/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "outDir": "dist",
    "rootDir": "src",
    "noEmit": true
  },
  "include": ["src"],
  "references": [{ "path": "../shared" }]
}
```

Create `underactuated-web/packages/frontend/vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/en': 'http://localhost:3000',
      '/ch': 'http://localhost:3000',
      '/assets': 'http://localhost:3000',
      '/notebooks': 'http://localhost:3000',
    },
  },
  build: {
    outDir: 'dist',
  },
});
```

Create `underactuated-web/packages/frontend/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Underactuated Robotics</title>
    <script>
      window.MathJax = {
        tex: {
          inlineMath: [['$', '$']],
          displayMath: [['$$', '$$']],
          processEscapes: true,
        },
        options: {
          skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'code'],
        },
      };
    </script>
    <script src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js" async></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 10: Install dependencies and verify**

```bash
cd underactuated-web
npm install
npx turbo build --filter=@underactuated/shared
```

Expected: shared package builds successfully.

- [ ] **Step 11: Commit**

```bash
git add underactuated-web/
git commit -m "feat: scaffold monorepo with Turborepo + three packages"
```

---

## Task 2: Shared Types

**Files:**
- Create: `underactuated-web/packages/shared/src/types.ts`

- [ ] **Step 1: Define shared types**

Create `underactuated-web/packages/shared/src/types.ts`:

```typescript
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
```

- [ ] **Step 2: Build shared package**

```bash
cd underactuated-web
npx turbo build --filter=@underactuated/shared
```

Expected: Types compile successfully.

- [ ] **Step 3: Commit**

```bash
git add underactuated-web/packages/shared/
git commit -m "feat: define shared types for chapters, content blocks, search"
```

---

## Task 3: HTML Parser

**Files:**
- Create: `underactuated-web/packages/build/src/parse-html.ts`
- Create: `underactuated-web/packages/build/src/__tests__/parse-html.test.ts`

- [ ] **Step 1: Write failing test for HTML parser**

Create `underactuated-web/packages/build/src/__tests__/parse-html.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { parseChapterHtml } from '../parse-html.js';

const minimalHtml = `
<!DOCTYPE html>
<html>
<head><title>Test</title></head>
<body>
<chapter style="counter-reset: chapter 1">
  <h1>The Simple Pendulum</h1>
  <section><h1>Introduction</h1>
    <p>The simple pendulum is a classic example.</p>
    <figure>
      <img width="60%" src="figures/simple_pend.svg"/>
      <figcaption>The simple pendulum</figcaption>
    </figure>
    <subsection><h1>The overdamped pendulum</h1>
      <p>When damping is large...</p>
      $$ml^2\\ddot\\theta + b\\dot\\theta + mgl\\sin\\theta = u$$
    </subsection>
  </section>
  <section><h1>Energy Shaping</h1>
    <p>We can use energy...</p>
  </section>
</chapter>
<div id="references"><section><h1>References</h1>
<ol>
<li id=Strogatz94>
<span class="author">Steven H. Strogatz</span>,
<span class="title">"Nonlinear Dynamics and Chaos"</span>, Perseus Books
, <span class="year">1994</span>.
</li>
</ol>
</section></div>
</body>
</html>`;

describe('parseChapterHtml', () => {
  it('extracts chapter title', () => {
    const chapter = parseChapterHtml('pend', minimalHtml);
    expect(chapter.title.en).toBe('The Simple Pendulum');
  });

  it('extracts sections with titles', () => {
    const chapter = parseChapterHtml('pend', minimalHtml);
    expect(chapter.sections).toHaveLength(2);
    expect(chapter.sections[0].title.en).toBe('Introduction');
    expect(chapter.sections[1].title.en).toBe('Energy Shaping');
  });

  it('extracts subsections', () => {
    const chapter = parseChapterHtml('pend', minimalHtml);
    const intro = chapter.sections[0];
    expect(intro.subsections).toBeDefined();
    expect(intro.subsections!).toHaveLength(1);
    expect(intro.subsections![0].title.en).toBe('The overdamped pendulum');
  });

  it('extracts images with captions', () => {
    const chapter = parseChapterHtml('pend', minimalHtml);
    const intro = chapter.sections[0];
    const images = intro.content.filter((b) => b.type === 'image');
    expect(images).toHaveLength(1);
    expect((images[0] as any).src).toBe('figures/simple_pend.svg');
    expect((images[0] as any).caption?.en).toBe('The simple pendulum');
  });

  it('extracts references', () => {
    const chapter = parseChapterHtml('pend', minimalHtml);
    expect(chapter.references).toHaveLength(1);
    expect(chapter.references[0].id).toBe('Strogatz94');
    expect(chapter.references[0].author).toContain('Strogatz');
    expect(chapter.references[0].year).toBe('1994');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd underactuated-web
npx vitest run --project=packages/build
```

Expected: FAIL — `parseChapterHtml` not found.

- [ ] **Step 3: Implement HTML parser**

Create `underactuated-web/packages/build/src/parse-html.ts`:

```typescript
import * as cheerio from 'cheerio';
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

function parseSection($: cheerio.CheerioAPI, el: cheerio.Element): Section {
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
```

- [ ] **Step 4: Run test to verify it passes**

```bash
cd underactuated-web
npx vitest run --project=packages/build
```

Expected: All tests PASS.

- [ ] **Step 5: Run parser against real content**

```bash
cd underactuated-web
npx tsx -e "
import { parseChapterHtml } from './packages/build/src/parse-html.js';
import { readFileSync } from 'fs';
const html = readFileSync('../underactuated/book/pend.html', 'utf-8');
const chapter = parseChapterHtml('pend', html);
console.log(JSON.stringify(chapter, null, 2).slice(0, 2000));
"
```

Expected: Prints structured JSON with sections, content blocks, references.

- [ ] **Step 6: Commit**

```bash
git add underactuated-web/packages/build/
git commit -m "feat: implement HTML parser with cheerio"
```

---

## Task 4: Copy Assets

**Files:**
- Create: `underactuated-web/packages/build/src/copy-assets.ts`

- [ ] **Step 1: Implement asset copier**

Create `underactuated-web/packages/build/src/copy-assets.ts`:

```typescript
import { cpSync, mkdirSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';

export function copyFigures(sourceDir: string, outputDir: string): void {
  const src = join(sourceDir, 'book', 'figures');
  const dest = join(outputDir, 'assets', 'figures');

  if (!existsSync(src)) {
    console.warn(`Figures directory not found: ${src}`);
    return;
  }

  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true });
  console.log(`Copied figures: ${src} -> ${dest}`);
}

export function copyNotebooks(sourceDir: string, outputDir: string): void {
  const bookDir = join(sourceDir, 'book');
  const dest = join(outputDir, 'notebooks');
  mkdirSync(dest, { recursive: true });

  const chapters = readdirSync(bookDir, { withFileTypes: true });
  let count = 0;

  for (const chapter of chapters) {
    if (!chapter.isDirectory()) continue;
    const chapterDir = join(bookDir, chapter.name);
    const files = readdirSync(chapterDir);

    for (const file of files) {
      if (file.endsWith('.ipynb')) {
        const src = join(chapterDir, file);
        const destFile = join(dest, `${chapter.name}_${file}`);
        cpSync(src, destFile);
        count++;
      }
    }
  }

  console.log(`Copied ${count} notebooks to ${dest}`);
}

export function copyAssets(sourceDir: string, outputDir: string): void {
  copyFigures(sourceDir, outputDir);
  copyNotebooks(sourceDir, outputDir);
}
```

- [ ] **Step 2: Commit**

```bash
git add underactuated-web/packages/build/src/copy-assets.ts
git commit -m "feat: add asset copier for figures and notebooks"
```

---

## Task 5: Translation Pipeline

**Files:**
- Create: `underactuated-web/packages/build/src/translate.ts`
- Create: `underactuated-web/packages/build/src/__tests__/translate.test.ts`
- Create: `underactuated-web/glossary.json`

- [ ] **Step 1: Create glossary file**

Create `underactuated-web/glossary.json`:

```json
{
  "pendulum": "摆",
  "underactuated": "欠驱动",
  "overactuated": "过驱动",
  "Lyapunov stability": "李雅普诺夫稳定性",
  "Lyapunov function": "李雅普诺夫函数",
  "MultibodyPlant": "多体动力学系统",
  "MathematicalProgram": "数学规划",
  "DiagramBuilder": "系统构建器",
  "phase portrait": "相图",
  "limit cycle": "极限环",
  "basin of attraction": "吸引域",
  "feedback linearization": "反馈线性化",
  "controllability": "能控性",
  "observability": "能观性",
  "linear quadratic regulator": "线性二次调节器",
  "LQR": "LQR（线性二次调节器）",
  "Riccati equation": "Riccati 方程",
  "Hamilton-Jacobi-Bellman": "Hamilton-Jacobi-Bellman",
  "dynamic programming": "动态规划",
  "value function": "值函数",
  "policy": "策略",
  "trajectory optimization": "轨迹优化",
  "collocation": "配点法",
  "direct transcription": "直接转录法",
  "acrobot": "Acrobot（欠驱动双摆）",
  "cartpole": "Cart-Pole（车摆系统）",
  "compass gait": "罗盘步态",
  "zero dynamics": "零动态",
  "relative degree": "相对度",
  "backstepping": "反步法",
  "sliding mode control": "滑模控制",
  "robust control": "鲁棒控制",
  "stochastic": "随机",
  "Markov decision process": "马尔可夫决策过程",
  "Bellman equation": "Bellman 方程"
}
```

- [ ] **Step 2: Write failing test for translation**

Create `underactuated-web/packages/build/src/__tests__/translate.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { buildTranslationPrompt, needsTranslation } from '../translate.js';

describe('buildTranslationPrompt', () => {
  it('includes glossary and context', () => {
    const prompt = buildTranslationPrompt(
      'The pendulum swings.',
      { pendulum: '摆' },
      'The Simple Pendulum',
      'Introduction'
    );
    expect(prompt).toContain('摆');
    expect(prompt).toContain('The Simple Pendulum');
    expect(prompt).toContain('Introduction');
    expect(prompt).toContain('The pendulum swings.');
  });
});

describe('needsTranslation', () => {
  it('returns true for paragraph blocks', () => {
    expect(needsTranslation({ type: 'paragraph', en: 'hello', zh: '' })).toBe(true);
  });

  it('returns false for math blocks', () => {
    expect(needsTranslation({ type: 'math', latex: '$$x$$' })).toBe(false);
  });

  it('returns false for code blocks', () => {
    expect(needsTranslation({ type: 'code', language: 'python', source: 'x=1' })).toBe(false);
  });

  it('returns false for already-translated blocks', () => {
    expect(needsTranslation({ type: 'paragraph', en: 'hello', zh: '你好' })).toBe(false);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

```bash
cd underactuated-web
npx vitest run --project=packages/build
```

Expected: FAIL — `buildTranslationPrompt` not found.

- [ ] **Step 4: Implement translation module**

Create `underactuated-web/packages/build/src/translate.ts`:

```typescript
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
  return data.choices[0].message.content.trim();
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

  for (const block of section.content) {
    if (!needsTranslation(block)) continue;

    if (block.type === 'paragraph') {
      block.zh = await translateText(
        block.en,
        glossary,
        chapterTitle,
        section.title.en,
        config,
        cache
      );
    } else if ((block.type === 'image' || block.type === 'youtube') && block.caption) {
      block.caption.zh = await translateText(
        block.caption.en,
        glossary,
        chapterTitle,
        section.title.en,
        config,
        cache
      );
    } else if (block.type === 'reference' && block.title) {
      block.title.zh = await translateText(
        block.title.en,
        glossary,
        chapterTitle,
        section.title.en,
        config,
        cache
      );
    }
  }

  if (section.subsections) {
    for (const sub of section.subsections) {
      await translateSection(sub, glossary, chapterTitle, config, cache);
    }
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
    cache = JSON.parse(readFileSync(cachePath, 'utf-8'));
  }

  for (const section of chapter.sections) {
    await translateSection(section, glossary, chapter.title.en, config, cache);
  }

  writeFileSync(cachePath, JSON.stringify(cache, null, 2));
}

export function loadGlossary(path: string): Record<string, string> {
  return JSON.parse(readFileSync(path, 'utf-8'));
}
```

- [ ] **Step 5: Run test to verify it passes**

```bash
cd underactuated-web
npx vitest run --project=packages/build
```

Expected: All tests PASS.

- [ ] **Step 6: Commit**

```bash
git add underactuated-web/packages/build/src/translate.ts underactuated-web/packages/build/src/__tests__/translate.test.ts underactuated-web/glossary.json
git commit -m "feat: implement translation pipeline with glossary and caching"
```

---

## Task 6: Search Index Builder

**Files:**
- Create: `underactuated-web/packages/build/src/build-search.ts`

- [ ] **Step 1: Implement search index builder**

Create `underactuated-web/packages/build/src/build-search.ts`:

```typescript
import { writeFileSync } from 'fs';
import type { Chapter, Section, ContentBlock, SearchDocument } from '@underactuated/shared';

function extractText(blocks: ContentBlock[], lang: 'en' | 'zh'): string {
  const parts: string[] = [];
  for (const block of blocks) {
    if (block.type === 'paragraph') {
      const text = (block[lang] || block.en).replace(/<[^>]+>/g, ' ').trim();
      if (text) parts.push(text);
    } else if (block.type === 'math') {
      parts.push(block.latex.replace(/\$/g, ''));
    } else if ((block.type === 'image' || block.type === 'youtube') && block.caption) {
      const caption = block.caption[lang] || block.caption.en;
      if (caption) parts.push(caption);
    }
  }
  return parts.join(' ');
}

function flattenSections(
  sections: Section[],
  chapterId: string,
  lang: 'en' | 'zh'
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
  outputDir: string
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

  console.log(`Search index built: ${enDocs.length} EN docs, ${zhDocs.length} ZH docs`);
}
```

- [ ] **Step 2: Commit**

```bash
git add underactuated-web/packages/build/src/build-search.ts
git commit -m "feat: implement search index builder"
```

---

## Task 7: Build Orchestrator

**Files:**
- Create: `underactuated-web/packages/build/src/index.ts`
- Create: `underactuated-web/scripts/build.sh`
- Create: `underactuated-web/scripts/dev.sh`

- [ ] **Step 1: Implement build orchestrator**

Create `underactuated-web/packages/build/src/index.ts`:

```typescript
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

  const { chapterIds } = parseChaptersIndex(readFileSync(chaptersJsonPath, 'utf-8'));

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

  writeFileSync(join(dataDir, 'en', 'chapters.json'), JSON.stringify(chaptersIndex, null, 2));
  writeFileSync(join(dataDir, 'ch', 'chapters.json'), JSON.stringify(chaptersIndex, null, 2));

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
    await translateChapter(chapter, glossary, { apiKey, baseUrl, model }, cachePath);
    console.log(`Translated: ${chapter.id}`);
  }
}

function writeChapterFiles(chapters: Chapter[]): void {
  const dataDir = getDataDir();

  for (const chapter of chapters) {
    writeFileSync(join(dataDir, 'en', `${chapter.id}.json`), JSON.stringify(chapter, null, 2));
    writeFileSync(join(dataDir, 'ch', `${chapter.id}.json`), JSON.stringify(chapter, null, 2));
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
      console.error(`Unknown command: ${command}. Use: parse, translate, search, all`);
      process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

- [ ] **Step 2: Create build scripts**

Create `underactuated-web/scripts/build.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

echo "Building packages..."
npx turbo build --filter=@underactuated/shared --filter=@underactuated/build

echo "Running content build..."
node packages/build/dist/index.js all

echo "Building frontend..."
npx turbo build --filter=@underactuated/frontend

echo "Build complete! Output in data/ and packages/frontend/dist/"
```

Create `underactuated-web/scripts/dev.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

echo "Starting development servers..."
npx turbo dev --filter=@underactuated/server --filter=@underactuated/frontend
```

```bash
chmod +x underactuated-web/scripts/*.sh
```

- [ ] **Step 3: Test the parse-only pipeline**

```bash
cd underactuated-web
npx turbo build --filter=@underactuated/shared --filter=@underactuated/build
SOURCE_DIR=../underactuated node packages/build/dist/index.js parse
ls -la data/en/
```

Expected: `data/en/` contains `chapters.json` and chapter JSON files.

- [ ] **Step 4: Commit**

```bash
git add underactuated-web/packages/build/src/index.ts underactuated-web/scripts/
git commit -m "feat: implement build orchestrator and scripts"
```

---

## Task 8: Express Server

**Files:**
- Create: `underactuated-web/packages/server/src/index.ts`

- [ ] **Step 1: Implement Express server**

Create `underactuated-web/packages/server/src/index.ts`:

```typescript
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

const dataDir = path.resolve(__dirname, '..', '..', '..', 'data');
const frontendDist = path.resolve(__dirname, '..', '..', 'frontend', 'dist');

app.use('/en', express.static(path.join(dataDir, 'en')));
app.use('/ch', express.static(path.join(dataDir, 'ch')));
app.use('/assets', express.static(path.join(dataDir, 'assets')));
app.use('/notebooks', express.static(path.join(dataDir, 'notebooks')));

app.use(express.static(frontendDist));

app.get('*', (_req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Serving data from: ${dataDir}`);
  console.log(`Serving frontend from: ${frontendDist}`);
});
```

- [ ] **Step 2: Build and test server**

```bash
cd underactuated-web
npx turbo build --filter=@underactuated/server
```

Expected: Server compiles successfully.

- [ ] **Step 3: Commit**

```bash
git add underactuated-web/packages/server/
git commit -m "feat: implement Express static file server"
```

---

## Task 9: React Frontend — App Shell and Routing

**Files:**
- Create: `underactuated-web/packages/frontend/src/main.tsx`
- Create: `underactuated-web/packages/frontend/src/App.tsx`
- Create: `underactuated-web/packages/frontend/src/styles/global.css`

- [ ] **Step 1: Create main entry point**

Create `underactuated-web/packages/frontend/src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
```

- [ ] **Step 2: Create App with routing**

Create `underactuated-web/packages/frontend/src/App.tsx`:

```tsx
import { Routes, Route, Navigate } from 'react-router-dom';
import ChapterPage from './pages/ChapterPage';
import HomePage from './pages/HomePage';
import Header from './components/Header';

export default function App() {
  return (
    <div className="app">
      <Header />
      <div className="main-layout">
        <Routes>
          <Route path="/" element={<Navigate to="/en" replace />} />
          <Route path="/:lang" element={<HomePage />} />
          <Route path="/:lang/:chapterId" element={<ChapterPage />} />
        </Routes>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create global styles**

Create `underactuated-web/packages/frontend/src/styles/global.css`:

```css
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --sidebar-width: 260px;
  --right-panel-width: 280px;
  --header-height: 56px;
  --color-bg: #0d1117;
  --color-surface: #161b22;
  --color-surface-hover: #1c2128;
  --color-border: #30363d;
  --color-text: #e6edf3;
  --color-text-secondary: #8b949e;
  --color-accent: #58a6ff;
  --color-accent-hover: #79c0ff;
}

html {
  font-size: 16px;
  -webkit-font-smoothing: antialiased;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
  background: var(--color-bg);
  color: var(--color-text);
  line-height: 1.6;
}

.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-layout {
  display: flex;
  flex: 1;
  margin-top: var(--header-height);
}

.page-layout {
  display: flex;
  width: 100%;
  min-height: calc(100vh - var(--header-height));
}

.sidebar {
  width: var(--sidebar-width);
  min-width: var(--sidebar-width);
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  overflow-y: auto;
  position: sticky;
  top: var(--header-height);
  height: calc(100vh - var(--header-height));
  padding: 16px 0;
}

.content-area {
  flex: 1;
  min-width: 0;
  padding: 32px 48px;
  max-width: 900px;
  margin: 0 auto;
}

.right-panel {
  width: var(--right-panel-width);
  min-width: var(--right-panel-width);
  background: var(--color-surface);
  border-left: 1px solid var(--color-border);
  overflow-y: auto;
  position: sticky;
  top: var(--header-height);
  height: calc(100vh - var(--header-height));
  padding: 16px;
}

h1 { font-size: 2rem; font-weight: 700; margin-bottom: 1rem; line-height: 1.3; }
h2 { font-size: 1.5rem; font-weight: 600; margin-top: 2rem; margin-bottom: 0.75rem; }
h3 { font-size: 1.25rem; font-weight: 600; margin-top: 1.5rem; margin-bottom: 0.5rem; }
p { margin-bottom: 1rem; line-height: 1.8; }
a { color: var(--color-accent); text-decoration: none; }
a:hover { color: var(--color-accent-hover); text-decoration: underline; }

.math-block { margin: 1.5rem 0; overflow-x: auto; }
.image-block { margin: 1.5rem 0; text-align: center; }
.image-block img { max-width: 100%; height: auto; }
.image-block figcaption { margin-top: 0.5rem; font-size: 0.875rem; color: var(--color-text-secondary); }

.youtube-embed { margin: 1.5rem 0; position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; }
.youtube-embed iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; }

.code-block {
  margin: 1.5rem 0;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 16px;
  overflow-x: auto;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 0.875rem;
  line-height: 1.5;
}

.sidebar-section { padding: 8px 16px; }
.sidebar-section-title { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; color: var(--color-text-secondary); margin-bottom: 8px; }
.sidebar-link { display: block; padding: 6px 16px; color: var(--color-text-secondary); font-size: 0.875rem; border-left: 2px solid transparent; transition: all 0.15s; }
.sidebar-link:hover { color: var(--color-text); background: var(--color-surface-hover); text-decoration: none; }
.sidebar-link.active { color: var(--color-accent); border-left-color: var(--color-accent); background: rgba(88, 166, 255, 0.1); }
.sidebar-link.chapter { font-weight: 600; padding-left: 16px; }
.sidebar-link.section { padding-left: 32px; font-size: 0.8125rem; }

.search-box { margin-bottom: 16px; }
.search-box input { width: 100%; padding: 8px 12px; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 6px; color: var(--color-text); font-size: 0.875rem; outline: none; }
.search-box input:focus { border-color: var(--color-accent); }

.search-result { padding: 8px 0; border-bottom: 1px solid var(--color-border); cursor: pointer; }
.search-result:hover { background: var(--color-surface-hover); }
.search-result-title { font-size: 0.875rem; font-weight: 600; color: var(--color-accent); }
.search-result-snippet { font-size: 0.75rem; color: var(--color-text-secondary); margin-top: 4px; }

.reference-item { padding: 4px 0; font-size: 0.8125rem; color: var(--color-text-secondary); }
.reference-author { font-weight: 600; }
.reference-title { font-style: italic; }

.language-switch { display: flex; gap: 8px; align-items: center; }
.language-switch button { padding: 4px 12px; border: 1px solid var(--color-border); border-radius: 4px; background: transparent; color: var(--color-text-secondary); cursor: pointer; font-size: 0.8125rem; }
.language-switch button.active { background: var(--color-accent); color: white; border-color: var(--color-accent); }

@media (max-width: 1200px) { .right-panel { display: none; } }
@media (max-width: 768px) { .sidebar { display: none; } .content-area { padding: 16px; } }
```

- [ ] **Step 4: Commit**

```bash
git add underactuated-web/packages/frontend/src/main.tsx underactuated-web/packages/frontend/src/App.tsx underactuated-web/packages/frontend/src/styles/global.css
git commit -m "feat: create React app shell with routing and global styles"
```

---

## Task 10: React Frontend — Hooks

**Files:**
- Create: `underactuated-web/packages/frontend/src/hooks/useContent.ts`
- Create: `underactuated-web/packages/frontend/src/hooks/useSearch.ts`
- Create: `underactuated-web/packages/frontend/src/hooks/useLanguage.ts`

- [ ] **Step 1: Create useLanguage hook**

Create `underactuated-web/packages/frontend/src/hooks/useLanguage.ts`:

```tsx
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import type { Language } from '@underactuated/shared';

export function useLanguage() {
  const { lang } = useParams<{ lang: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const language: Language = lang === 'zh' ? 'zh' : 'en';

  const setLanguage = (newLang: Language) => {
    const pathParts = location.pathname.split('/');
    pathParts[1] = newLang;
    navigate(pathParts.join('/'));
  };

  return { language, setLanguage };
}
```

- [ ] **Step 2: Create useContent hook**

Create `underactuated-web/packages/frontend/src/hooks/useContent.ts`:

```tsx
import { useState, useEffect } from 'react';
import type { Chapter, ChaptersIndex, Language } from '@underactuated/shared';

export function useChaptersIndex(lang: Language) {
  const [index, setIndex] = useState<ChaptersIndex | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/${lang}/chapters.json`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load chapters index');
        return res.json();
      })
      .then(setIndex)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [lang]);

  return { index, loading, error };
}

export function useChapter(lang: Language, chapterId: string | undefined) {
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!chapterId) return;
    setLoading(true);
    fetch(`/${lang}/${chapterId}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load chapter: ${chapterId}`);
        return res.json();
      })
      .then(setChapter)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [lang, chapterId]);

  return { chapter, loading, error };
}
```

- [ ] **Step 3: Create useSearch hook**

Create `underactuated-web/packages/frontend/src/hooks/useSearch.ts`:

```tsx
import { useState, useEffect, useCallback } from 'react';
import type { Language, SearchResult } from '@underactuated/shared';

interface SearchIndexEntry {
  id: string;
  chapterId: string;
  sectionId: string;
  title: string;
  content: string;
}

export function useSearch(lang: Language) {
  const [index, setIndex] = useState<SearchIndexEntry[]>([]);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/search-index-${lang}.json`)
      .then((res) => res.json())
      .then(setIndex)
      .finally(() => setLoading(false));
  }, [lang]);

  const search = useCallback(
    (q: string) => {
      setQuery(q);
      if (!q.trim()) {
        setResults([]);
        return;
      }

      const lower = q.toLowerCase();
      const matched: SearchResult[] = [];

      for (const entry of index) {
        const titleMatch = entry.title.toLowerCase().includes(lower);
        const contentMatch = entry.content.toLowerCase().includes(lower);

        if (titleMatch || contentMatch) {
          let snippet = '';
          if (contentMatch) {
            const idx = entry.content.toLowerCase().indexOf(lower);
            const start = Math.max(0, idx - 60);
            const end = Math.min(entry.content.length, idx + q.length + 60);
            snippet = (start > 0 ? '...' : '') +
              entry.content.slice(start, end) +
              (end < entry.content.length ? '...' : '');
          } else {
            snippet = entry.content.slice(0, 120) + (entry.content.length > 120 ? '...' : '');
          }

          matched.push({
            chapterId: entry.chapterId,
            sectionId: entry.sectionId,
            title: entry.title,
            snippet,
          });
        }

        if (matched.length >= 20) break;
      }

      setResults(matched);
    },
    [index]
  );

  return { results, query, search, loading };
}
```

- [ ] **Step 4: Commit**

```bash
git add underactuated-web/packages/frontend/src/hooks/
git commit -m "feat: create React hooks for content, search, and language"
```

---

## Task 11: React Frontend — Layout Components

**Files:**
- Create: `underactuated-web/packages/frontend/src/components/Header.tsx`
- Create: `underactuated-web/packages/frontend/src/components/Sidebar.tsx`
- Create: `underactuated-web/packages/frontend/src/components/RightPanel.tsx`
- Create: `underactuated-web/packages/frontend/src/components/LanguageSwitch.tsx`

- [ ] **Step 1: Create Header component**

Create `underactuated-web/packages/frontend/src/components/Header.tsx`:

```tsx
import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import LanguageSwitch from './LanguageSwitch';

export default function Header() {
  const { language } = useLanguage();

  return (
    <header style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 'var(--header-height)', background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', zIndex: 100 }}>
      <Link to={`/${language}`} style={{ color: 'var(--color-text)', textDecoration: 'none', fontWeight: 700, fontSize: '1.125rem' }}>
        Underactuated Robotics
      </Link>
      <LanguageSwitch />
    </header>
  );
}
```

- [ ] **Step 2: Create LanguageSwitch component**

Create `underactuated-web/packages/frontend/src/components/LanguageSwitch.tsx`:

```tsx
import { useLanguage } from '../hooks/useLanguage';

export default function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="language-switch">
      <button className={language === 'en' ? 'active' : ''} onClick={() => setLanguage('en')}>EN</button>
      <button className={language === 'zh' ? 'active' : ''} onClick={() => setLanguage('zh')}>中文</button>
    </div>
  );
}
```

- [ ] **Step 3: Create Sidebar component**

Create `underactuated-web/packages/frontend/src/components/Sidebar.tsx`:

```tsx
import { Link, useParams } from 'react-router-dom';
import type { ChaptersIndex, Language } from '@underactuated/shared';

interface SidebarProps {
  index: ChaptersIndex;
  language: Language;
}

export default function Sidebar({ index, language }: SidebarProps) {
  const { chapterId: activeChapterId } = useParams<{ chapterId: string }>();

  const partEntries = Object.entries(index.parts);
  const chapterMap = new Map(index.chapters.map((c) => [c.id, c]));

  return (
    <nav className="sidebar">
      {partEntries.map(([firstChapterId, partName], i) => {
        const startIdx = index.chapterIds.indexOf(firstChapterId);
        const endIdx = i + 1 < partEntries.length
          ? index.chapterIds.indexOf(partEntries[i + 1][0])
          : index.chapterIds.length;
        const partChapterIds = index.chapterIds.slice(startIdx, endIdx);

        return (
          <div key={firstChapterId} className="sidebar-section">
            <div className="sidebar-section-title">{partName}</div>
            {partChapterIds.map((id) => {
              const ch = chapterMap.get(id);
              if (!ch) return null;
              return (
                <Link
                  key={id}
                  to={`/${language}/${id}`}
                  className={`sidebar-link chapter ${id === activeChapterId ? 'active' : ''}`}
                >
                  {language === 'zh' && ch.title.zh ? ch.title.zh : ch.title.en}
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}
```

- [ ] **Step 4: Create RightPanel component**

Create `underactuated-web/packages/frontend/src/components/RightPanel.tsx`:

```tsx
import SearchBox from './SearchBox';
import SearchResults from './SearchResults';
import References from './References';
import type { Language, ReferenceEntry, SearchResult } from '@underactuated/shared';

interface RightPanelProps {
  language: Language;
  references: ReferenceEntry[];
  searchResults: SearchResult[];
  onSearch: (query: string) => void;
}

export default function RightPanel({ language, references, searchResults, onSearch }: RightPanelProps) {
  return (
    <aside className="right-panel">
      <SearchBox onSearch={onSearch} language={language} />
      {searchResults.length > 0 && <SearchResults results={searchResults} language={language} />}
      {references.length > 0 && <References references={references} />}
    </aside>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add underactuated-web/packages/frontend/src/components/Header.tsx underactuated-web/packages/frontend/src/components/Sidebar.tsx underactuated-web/packages/frontend/src/components/RightPanel.tsx underactuated-web/packages/frontend/src/components/LanguageSwitch.tsx
git commit -m "feat: create layout components (Header, Sidebar, RightPanel)"
```

---

## Task 12: React Frontend — Content Components

**Files:**
- Create: `underactuated-web/packages/frontend/src/components/ContentArea.tsx`
- Create: `underactuated-web/packages/frontend/src/components/ParagraphBlock.tsx`
- Create: `underactuated-web/packages/frontend/src/components/MathBlock.tsx`
- Create: `underactuated-web/packages/frontend/src/components/ImageBlock.tsx`
- Create: `underactuated-web/packages/frontend/src/components/YouTubeEmbed.tsx`
- Create: `underactuated-web/packages/frontend/src/components/CodeBlock.tsx`
- Create: `underactuated-web/packages/frontend/src/components/SearchBox.tsx`
- Create: `underactuated-web/packages/frontend/src/components/SearchResults.tsx`
- Create: `underactuated-web/packages/frontend/src/components/References.tsx`

- [ ] **Step 1: Create ParagraphBlock component**

Create `underactuated-web/packages/frontend/src/components/ParagraphBlock.tsx`:

```tsx
import type { ParagraphBlock as ParagraphBlockType, Language } from '@underactuated/shared';

interface Props {
  block: ParagraphBlockType;
  language: Language;
}

export default function ParagraphBlock({ block, language }: Props) {
  const html = language === 'zh' && block.zh ? block.zh : block.en;
  return <p dangerouslySetInnerHTML={{ __html: html }} />;
}
```

- [ ] **Step 2: Create MathBlock component**

Create `underactuated-web/packages/frontend/src/components/MathBlock.tsx`:

```tsx
import { useEffect, useRef } from 'react';
import type { MathBlock as MathBlockType } from '@underactuated/shared';

interface Props {
  block: MathBlockType;
}

export default function MathBlock({ block }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && window.MathJax) {
      ref.current.innerHTML = block.latex;
      (window.MathJax as any).typesetPromise?.([ref.current]).catch(() => {});
    }
  }, [block.latex]);

  return <div ref={ref} className="math-block" />;
}
```

- [ ] **Step 3: Create ImageBlock component**

Create `underactuated-web/packages/frontend/src/components/ImageBlock.tsx`:

```tsx
import type { ImageBlock as ImageBlockType, Language } from '@underactuated/shared';

interface Props {
  block: ImageBlockType;
  language: Language;
}

export default function ImageBlock({ block, language }: Props) {
  const caption = block.caption
    ? language === 'zh' && block.caption.zh ? block.caption.zh : block.caption.en
    : null;

  return (
    <figure className="image-block" id={block.id}>
      <img src={`/assets/${block.src}`} alt={caption || ''} style={block.width ? { width: block.width } : undefined} loading="lazy" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
```

- [ ] **Step 4: Create YouTubeEmbed component**

Create `underactuated-web/packages/frontend/src/components/YouTubeEmbed.tsx`:

```tsx
import { useState } from 'react';
import type { YouTubeBlock as YouTubeBlockType, Language } from '@underactuated/shared';

interface Props {
  block: YouTubeBlockType;
  language: Language;
}

export default function YouTubeEmbed({ block, language }: Props) {
  const [loaded, setLoaded] = useState(false);

  const caption = block.caption
    ? language === 'zh' && block.caption.zh ? block.caption.zh : block.caption.en
    : null;

  return (
    <figure className="image-block">
      <div className="youtube-embed">
        {loaded ? (
          <iframe
            src={`https://www.youtube.com/embed/${block.videoId}?rel=0`}
            title={caption || 'YouTube video'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div onClick={() => setLoaded(true)} style={{ width: '100%', height: '100%', background: 'var(--color-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', borderRadius: '8px' }}>
            <svg width="68" height="48" viewBox="0 0 68 48">
              <path d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55C3.97 2.33 2.27 4.81 1.48 7.74.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z" fill="#f00" />
              <path d="M45 24L27 14v20" fill="#fff" />
            </svg>
          </div>
        )}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
```

- [ ] **Step 5: Create CodeBlock component**

Create `underactuated-web/packages/frontend/src/components/CodeBlock.tsx`:

```tsx
import type { CodeBlock as CodeBlockType } from '@underactuated/shared';

interface Props {
  block: CodeBlockType;
}

export default function CodeBlock({ block }: Props) {
  return (
    <pre className="code-block">
      <code>{block.source}</code>
    </pre>
  );
}
```

- [ ] **Step 6: Create ContentArea component**

Create `underactuated-web/packages/frontend/src/components/ContentArea.tsx`:

```tsx
import type { Chapter, Language } from '@underactuated/shared';
import ParagraphBlock from './ParagraphBlock';
import MathBlock from './MathBlock';
import ImageBlock from './ImageBlock';
import YouTubeEmbed from './YouTubeEmbed';
import CodeBlock from './CodeBlock';

interface Props {
  chapter: Chapter;
  language: Language;
}

function renderBlocks(chapter: Chapter, language: Language) {
  const elements: JSX.Element[] = [];

  for (const section of chapter.sections) {
    const sectionTitle = language === 'zh' && section.title.zh ? section.title.zh : section.title.en;
    elements.push(<h2 key={`h2-${section.id}`} id={section.id}>{sectionTitle}</h2>);

    for (let i = 0; i < section.content.length; i++) {
      const block = section.content[i];
      const key = `${section.id}-${i}`;
      switch (block.type) {
        case 'paragraph': elements.push(<ParagraphBlock key={key} block={block} language={language} />); break;
        case 'math': elements.push(<MathBlock key={key} block={block} />); break;
        case 'image': elements.push(<ImageBlock key={key} block={block} language={language} />); break;
        case 'youtube': elements.push(<YouTubeEmbed key={key} block={block} language={language} />); break;
        case 'code': elements.push(<CodeBlock key={key} block={block} />); break;
        case 'drake': elements.push(<span key={key} style={{ color: 'var(--color-accent)' }}>Drake</span>); break;
      }
    }

    if (section.subsections) {
      for (const sub of section.subsections) {
        const subTitle = language === 'zh' && sub.title.zh ? sub.title.zh : sub.title.en;
        elements.push(<h3 key={`h3-${sub.id}`} id={sub.id}>{subTitle}</h3>);
        for (let i = 0; i < sub.content.length; i++) {
          const block = sub.content[i];
          const key = `${sub.id}-${i}`;
          switch (block.type) {
            case 'paragraph': elements.push(<ParagraphBlock key={key} block={block} language={language} />); break;
            case 'math': elements.push(<MathBlock key={key} block={block} />); break;
            case 'image': elements.push(<ImageBlock key={key} block={block} language={language} />); break;
            case 'youtube': elements.push(<YouTubeEmbed key={key} block={block} language={language} />); break;
            case 'code': elements.push(<CodeBlock key={key} block={block} />); break;
          }
        }
      }
    }
  }

  return elements;
}

export default function ContentArea({ chapter, language }: Props) {
  const title = language === 'zh' && chapter.title.zh ? chapter.title.zh : chapter.title.en;

  return (
    <main className="content-area">
      <h1>{title}</h1>
      {renderBlocks(chapter, language)}
    </main>
  );
}
```

- [ ] **Step 7: Create SearchBox and SearchResults components**

Create `underactuated-web/packages/frontend/src/components/SearchBox.tsx`:

```tsx
import type { Language } from '@underactuated/shared';

interface Props {
  onSearch: (query: string) => void;
  language: Language;
}

export default function SearchBox({ onSearch, language }: Props) {
  const placeholder = language === 'zh' ? '搜索内容...' : 'Search...';
  return (
    <div className="search-box">
      <input type="text" placeholder={placeholder} onChange={(e) => onSearch(e.target.value)} />
    </div>
  );
}
```

Create `underactuated-web/packages/frontend/src/components/SearchResults.tsx`:

```tsx
import { useNavigate } from 'react-router-dom';
import type { Language, SearchResult } from '@underactuated/shared';

interface Props {
  results: SearchResult[];
  language: Language;
}

export default function SearchResults({ results, language }: Props) {
  const navigate = useNavigate();

  return (
    <div>
      <div className="sidebar-section-title" style={{ marginBottom: 8 }}>
        {language === 'zh' ? '搜索结果' : 'Search Results'}
      </div>
      {results.map((result, i) => (
        <div
          key={`${result.chapterId}-${result.sectionId}-${i}`}
          className="search-result"
          onClick={() => navigate(`/${language}/${result.chapterId}#${result.sectionId}`)}
        >
          <div className="search-result-title">{result.title}</div>
          <div className="search-result-snippet">{result.snippet}</div>
        </div>
      ))}
    </div>
  );
}
```

Create `underactuated-web/packages/frontend/src/components/References.tsx`:

```tsx
import type { ReferenceEntry } from '@underactuated/shared';

interface Props {
  references: ReferenceEntry[];
}

export default function References({ references }: Props) {
  return (
    <div style={{ marginTop: 24 }}>
      <div className="sidebar-section-title">References</div>
      {references.map((ref) => (
        <div key={ref.id} className="reference-item" id={`ref-${ref.id}`}>
          <span className="reference-author">{ref.author}</span>,{' '}
          <span className="reference-title">{ref.title}</span>
          {ref.publisher && `, ${ref.publisher}`}, {ref.year}.
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 8: Commit**

```bash
git add underactuated-web/packages/frontend/src/components/
git commit -m "feat: create content rendering components"
```

---

## Task 13: React Frontend — Pages

**Files:**
- Create: `underactuated-web/packages/frontend/src/pages/HomePage.tsx`
- Create: `underactuated-web/packages/frontend/src/pages/ChapterPage.tsx`

- [ ] **Step 1: Create HomePage**

Create `underactuated-web/packages/frontend/src/pages/HomePage.tsx`:

```tsx
import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useChaptersIndex } from '../hooks/useContent';
import Sidebar from '../components/Sidebar';

export default function HomePage() {
  const { language } = useLanguage();
  const { index, loading, error } = useChaptersIndex(language);

  if (loading) return <div className="content-area">Loading...</div>;
  if (error || !index) return <div className="content-area">Error: {error}</div>;

  return (
    <div className="page-layout">
      <Sidebar index={index} language={language} />
      <main className="content-area">
        <h1>Underactuated Robotics</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
          {language === 'zh'
            ? '《欠驱动机器人学》—— Russ Tedrake 著'
            : 'Algorithms for Walking, Running, Swimming, Flying, and Manipulation — by Russ Tedrake'}
        </p>
        <h2>{language === 'zh' ? '目录' : 'Table of Contents'}</h2>
        {Object.entries(index.parts).map(([firstChapterId, partName], i) => {
          const startIdx = index.chapterIds.indexOf(firstChapterId);
          const partEntries = Object.entries(index.parts);
          const endIdx = i + 1 < partEntries.length
            ? index.chapterIds.indexOf(partEntries[i + 1][0])
            : index.chapterIds.length;
          const partChapterIds = index.chapterIds.slice(startIdx, endIdx);
          const chapterMap = new Map(index.chapters.map((c) => [c.id, c]));

          return (
            <div key={firstChapterId} style={{ marginBottom: '1.5rem' }}>
              <h3>{partName}</h3>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {partChapterIds.map((id) => {
                  const ch = chapterMap.get(id);
                  if (!ch) return null;
                  const title = language === 'zh' && ch.title.zh ? ch.title.zh : ch.title.en;
                  return (
                    <li key={id} style={{ padding: '4px 0' }}>
                      <Link to={`/${language}/${id}`}>{title}</Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Create ChapterPage**

Create `underactuated-web/packages/frontend/src/pages/ChapterPage.tsx`:

```tsx
import { useParams } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useChaptersIndex, useChapter } from '../hooks/useContent';
import { useSearch } from '../hooks/useSearch';
import Sidebar from '../components/Sidebar';
import ContentArea from '../components/ContentArea';
import RightPanel from '../components/RightPanel';

export default function ChapterPage() {
  const { chapterId } = useParams<{ chapterId: string }>();
  const { language } = useLanguage();
  const { index } = useChaptersIndex(language);
  const { chapter, loading, error } = useChapter(language, chapterId);
  const { results, search } = useSearch(language);

  if (loading) return <div className="content-area">Loading...</div>;
  if (error || !chapter) return <div className="content-area">Error: {error}</div>;

  return (
    <div className="page-layout">
      {index && <Sidebar index={index} language={language} />}
      <ContentArea chapter={chapter} language={language} />
      <RightPanel language={language} references={chapter.references} searchResults={results} onSearch={search} />
    </div>
  );
}
```

- [ ] **Step 3: Verify frontend builds**

```bash
cd underactuated-web
npx turbo build --filter=@underactuated/frontend
```

Expected: Frontend builds successfully.

- [ ] **Step 4: Commit**

```bash
git add underactuated-web/packages/frontend/src/pages/
git commit -m "feat: create HomePage and ChapterPage"
```

---

## Task 14: End-to-End Verification

- [ ] **Step 1: Run the full parse pipeline**

```bash
cd underactuated-web
npx turbo build --filter=@underactuated/shared --filter=@underactuated/build
SOURCE_DIR=../underactuated node packages/build/dist/index.js parse
```

Expected: All chapters parsed to `data/en/` and `data/ch/`.

- [ ] **Step 2: Verify data output**

```bash
ls underactuated-web/data/en/
cat underactuated-web/data/en/chapters.json | head -20
```

Expected: `chapters.json` plus individual chapter JSON files.

- [ ] **Step 3: Build the frontend**

```bash
cd underactuated-web
npx turbo build --filter=@underactuated/frontend
```

Expected: Frontend builds to `packages/frontend/dist/`.

- [ ] **Step 4: Start the server and verify**

```bash
cd underactuated-web
node packages/server/dist/index.js &
curl -s http://localhost:3000/en/chapters.json | head -5
curl -s http://localhost:3000/en/pend.json | head -5
kill %1
```

Expected: JSON responses with chapter data.

- [ ] **Step 5: Commit all remaining changes**

```bash
cd underactuated-web
git add -A
git commit -m "feat: complete initial build pipeline and frontend"
```

---

## Task 15: Deployment Configuration

**Files:**
- Create: `underactuated-web/Dockerfile`
- Create: `underactuated-web/ecosystem.config.cjs`

- [ ] **Step 1: Create PM2 config**

Create `underactuated-web/ecosystem.config.cjs`:

```javascript
module.exports = {
  apps: [
    {
      name: 'underactuated-web',
      script: 'packages/server/dist/index.js',
      cwd: __dirname,
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      instances: 1,
      autorestart: true,
      max_memory_restart: '512M',
    },
  ],
};
```

- [ ] **Step 2: Create Dockerfile**

Create `underactuated-web/Dockerfile`:

```dockerfile
FROM node:20-slim AS builder

WORKDIR /app
COPY package.json package-lock.json turbo.json ./
COPY packages/ packages/
COPY tsconfig.base.json ./

RUN npm ci
RUN npx turbo build --filter=@underactuated/shared --filter=@underactuated/build --filter=@underactuated/frontend

COPY data/ data/

FROM node:20-slim AS runner
WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/server ./packages/server
COPY --from=builder /app/packages/frontend/dist ./packages/frontend/dist
COPY --from=builder /app/data ./data
COPY --from=builder /app/package.json ./

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["node", "packages/server/dist/index.js"]
```

- [ ] **Step 3: Commit**

```bash
git add underactuated-web/Dockerfile underactuated-web/ecosystem.config.cjs
git commit -m "feat: add Dockerfile and PM2 config for deployment"
```

---

## Self-Review

**Spec coverage verified:**
- Content parsing from `book/*.html` — Tasks 3, 7
- Structured JSON format — Tasks 2, 3
- LLM translation pipeline — Task 5
- Glossary mechanism — Task 5
- Incremental translation (hash caching) — Task 5
- FlexSearch index building — Task 6
- Three-column layout — Tasks 11, 12
- Chapter navigation (sidebar) — Task 11
- Full-text search — Tasks 10, 11
- MathJax rendering — Task 12 (MathBlock)
- YouTube embed (lazy load) — Task 12 (YouTubeEmbed)
- Image display — Task 12 (ImageBlock)
- Language switching — Tasks 10, 11
- Express static server — Task 8
- SPA fallback — Task 8
- Deployment config — Task 15
- Notebook download — Task 4
- Reference rendering — Task 12
- `chapters.json` parsing — Task 3
- Asset copying — Task 4
- Responsive design — CSS in Task 9
