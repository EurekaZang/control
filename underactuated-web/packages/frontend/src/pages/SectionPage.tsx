import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Chapter, Section, ContentBlock, Language } from '@underactuated/shared';
import { useAppContext } from '../App';

declare global {
  interface Window {
    MathJax?: { typeset?: (elements?: HTMLElement[]) => void };
  }
}

function MathBlock({ latex }: { latex: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.textContent = `$$${latex}$$`;
      window.MathJax?.typeset?.([ref.current]);
    }
  }, [latex]);

  return <div className="content-block" ref={ref} />;
}

function ContentBlockView({ block, lang }: { block: ContentBlock; lang: 'en' | 'zh' }) {
  switch (block.type) {
    case 'paragraph':
      return (
        <div className="content-block">
          <p>{block[lang]}</p>
        </div>
      );
    case 'math':
      return <MathBlock latex={block.latex} />;
    case 'image':
      return (
        <figure className="content-block content-block--image">
          <img src={`/assets/${block.src}`} alt={block.caption?.[lang] || ''} />
          {block.caption && <figcaption>{block.caption[lang]}</figcaption>}
        </figure>
      );
    case 'youtube':
      return (
        <div className="content-block content-block--image">
          <iframe
            width="560"
            height="315"
            src={`https://www.youtube.com/embed/${block.videoId}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={block.caption?.[lang] || 'YouTube video'}
          />
          {block.caption && <figcaption>{block.caption[lang]}</figcaption>}
        </div>
      );
    case 'code':
      return (
        <div className="content-block">
          <pre>
            <code>{block.source}</code>
          </pre>
        </div>
      );
    case 'reference':
      return (
        <div className="content-block">
          <p>
            [{block.key}] {block.title?.[lang]}
          </p>
        </div>
      );
    default:
      return null;
  }
}

function SectionView({ section, lang }: { section: Section; lang: 'en' | 'zh' }) {
  return (
    <div id={section.id}>
      <h2 className="section-title">{section.title[lang]}</h2>
      {section.content.map((block, i) => (
        <ContentBlockView key={i} block={block} lang={lang} />
      ))}
      {section.subsections?.map((sub) => (
        <SectionView key={sub.id} section={sub} lang={lang} />
      ))}
    </div>
  );
}

export default function SectionPage() {
  const { lang, chapterId, sectionId } = useParams<{
    lang: string;
    chapterId: string;
    sectionId: string;
  }>();
  const { language, setLanguage } = useAppContext();
  const [chapter, setChapter] = useState<Chapter | null>(null);

  useEffect(() => {
    if (lang === 'en' || lang === 'zh') {
      setLanguage(lang as Language);
    }
  }, [lang, setLanguage]);

  useEffect(() => {
    if (!chapterId) return;
    const dataLang = language === 'zh' ? 'ch' : language;
    fetch(`/${dataLang}/${chapterId}.json`)
      .then((res) => res.json())
      .then((data: Chapter) => setChapter(data))
      .catch(console.error);
  }, [chapterId, language]);

  const langField = language === 'zh' ? 'zh' : 'en';
  const langPrefix = language === 'zh' ? 'ch' : language;

  const section = chapter?.sections.find((s) => s.id === sectionId);

  return (
    <div>
      <header className="header">
        <div className="header__title">
          <Link to={`/${langPrefix}`}>Underactuated Robotics</Link>
        </div>
        <nav className="header__nav">
          <div className="lang-toggle">
            <button
              className={`lang-toggle__btn ${language === 'en' ? 'lang-toggle__btn--active' : ''}`}
              onClick={() => setLanguage('en')}
            >
              EN
            </button>
            <button
              className={`lang-toggle__btn ${language === 'zh' ? 'lang-toggle__btn--active' : ''}`}
              onClick={() => setLanguage('zh')}
            >
              ZH
            </button>
          </div>
        </nav>
      </header>
      <nav className="sidebar">
        {chapter?.sections.map((s) => (
          <Link
            key={s.id}
            to={`/${langPrefix}/${chapterId}/${s.id}`}
            className={`sidebar__link ${s.id === sectionId ? 'sidebar__link--active' : ''}`}
          >
            {s.title[langField]}
          </Link>
        ))}
      </nav>
      <main className="main">
        <div className="main__content">
          {chapter && section ? (
            <>
              <Link to={`/${langPrefix}/${chapterId}`}>
                {chapter.title[langField]}
              </Link>
              <SectionView section={section} lang={langField} />
            </>
          ) : (
            <p>Loading...</p>
          )}
        </div>
      </main>
    </div>
  );
}
