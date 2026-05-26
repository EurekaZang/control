import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { ChaptersIndex, Language } from '@underactuated/shared';
import { useAppContext } from '../App';

export default function HomePage() {
  const { lang } = useParams<{ lang?: string }>();
  const { language, setLanguage } = useAppContext();
  const [index, setIndex] = useState<ChaptersIndex | null>(null);

  useEffect(() => {
    if (lang === 'en' || lang === 'zh') {
      setLanguage(lang as Language);
    }
  }, [lang, setLanguage]);

  useEffect(() => {
    const dataLang = language === 'zh' ? 'ch' : language;
    fetch(`/${dataLang}/chapters.json`)
      .then((res) => res.json())
      .then((data: ChaptersIndex) => setIndex(data))
      .catch(console.error);
  }, [language]);

  const currentLang = lang || language;
  const langPrefix = currentLang === 'zh' ? 'ch' : currentLang;

  const groupedChapters: Record<string, typeof index extends null ? never : ChaptersIndex['chapters']> = {};
  if (index) {
    for (const chapter of index.chapters) {
      const part = index.parts[chapter.id] || 'Other';
      if (!groupedChapters[part]) groupedChapters[part] = [];
      groupedChapters[part].push(chapter);
    }
  }

  return (
    <div>
      <header className="header">
        <div className="header__title">
          <Link to={`/${currentLang}`}>Underactuated Robotics</Link>
        </div>
        <nav className="header__nav">
          <div className="lang-toggle">
            <button
              className={`lang-toggle__btn ${currentLang === 'en' ? 'lang-toggle__btn--active' : ''}`}
              onClick={() => setLanguage('en')}
            >
              EN
            </button>
            <button
              className={`lang-toggle__btn ${currentLang === 'zh' ? 'lang-toggle__btn--active' : ''}`}
              onClick={() => setLanguage('zh')}
            >
              ZH
            </button>
          </div>
        </nav>
      </header>
      <main className="main">
        <div className="main__content">
          <h1 className="chapter-title">
            {currentLang === 'zh' ? '欠驱动机器人学' : 'Underactuated Robotics'}
          </h1>
          <p>
            {currentLang === 'zh'
              ? '作者：Russ Tedrake（MIT 6.821/6.832）'
              : 'By Russ Tedrake (MIT 6.821/6.832)'}
          </p>
          {index &&
            Object.entries(groupedChapters).map(([part, chapters]) => (
              <div key={part}>
                <h2 className="section-title">{part}</h2>
                <ul>
                  {chapters.map((ch) => (
                    <li key={ch.id}>
                      <Link to={`/${langPrefix}/${ch.id}`}>
                        {ch.title[currentLang === 'zh' ? 'zh' : 'en']}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </main>
    </div>
  );
}
