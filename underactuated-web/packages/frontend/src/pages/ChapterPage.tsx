import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Chapter, Language } from '@underactuated/shared';
import { useAppContext } from '../App';

export default function ChapterPage() {
  const { lang, chapterId } = useParams<{ lang: string; chapterId: string }>();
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
      <main className="main">
        <div className="main__content">
          {chapter ? (
            <>
              <h1 className="chapter-title">{chapter.title[langField]}</h1>
              {chapter.sections.map((section) => (
                <div key={section.id} className="content-block">
                  <Link to={`/${langPrefix}/${chapterId}/${section.id}`}>
                    <h2 className="section-title">{section.title[langField]}</h2>
                  </Link>
                </div>
              ))}
            </>
          ) : (
            <p>Loading...</p>
          )}
        </div>
      </main>
    </div>
  );
}
