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
