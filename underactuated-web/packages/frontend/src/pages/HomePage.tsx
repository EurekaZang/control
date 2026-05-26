import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Language } from '@underactuated/shared';
import { useAppContext } from '../App';
import { useChaptersIndex } from '../hooks/useContent';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

export default function HomePage() {
  const { lang } = useParams<{ lang?: string }>();
  const { setLanguage } = useAppContext();
  const { index, loading } = useChaptersIndex();

  useEffect(() => {
    if (lang === 'en' || lang === 'zh') {
      setLanguage(lang as Language);
    }
  }, [lang, setLanguage]);

  const currentLang = lang || 'en';
  const langField = currentLang === 'zh' ? 'zh' : 'en';
  const langPrefix = currentLang === 'zh' ? 'ch' : currentLang;

  const groupedChapters: Record<string, NonNullable<typeof index>['chapters']> = {};
  if (index) {
    for (const chapter of index.chapters) {
      const part = index.parts[chapter.id] || 'Other';
      if (!groupedChapters[part]) groupedChapters[part] = [];
      groupedChapters[part].push(chapter);
    }
  }

  return (
    <div>
      <Header />
      <Sidebar chaptersIndex={index} />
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
          {loading && <p>Loading...</p>}
          {index &&
            Object.entries(groupedChapters).map(([part, chapters]) => (
              <div key={part}>
                <h2 className="section-title">{part}</h2>
                <ul>
                  {chapters.map((ch) => (
                    <li key={ch.id}>
                      <Link to={`/${langPrefix}/${ch.id}`}>
                        {ch.title[langField]}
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
