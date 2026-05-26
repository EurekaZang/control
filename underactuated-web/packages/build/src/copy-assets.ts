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

  if (!existsSync(bookDir)) {
    console.warn(`Book directory not found: ${bookDir}`);
    return;
  }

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
