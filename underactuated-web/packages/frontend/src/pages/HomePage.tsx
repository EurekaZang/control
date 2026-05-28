import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Language } from '@underactuated/shared';
import { useAppContext } from '../App';
import { useChaptersIndex } from '../hooks/useContent';
import { useNotesContext } from '../NotesContext';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

export default function HomePage() {
  const { lang } = useParams<{ lang?: string }>();
  const { setLanguage } = useAppContext();
  const { index, loading } = useChaptersIndex();
  const { sidebarOpen } = useNotesContext();

  useEffect(() => {
    if (lang === 'en') {
      setLanguage('en');
    } else if (lang === 'zh' || lang === 'ch') {
      setLanguage('zh');
    }
  }, [lang, setLanguage]);

  const currentLang = (lang === 'zh' || lang === 'ch') ? 'zh' : 'en';
  const langField = currentLang;
  const langPrefix = currentLang === 'zh' ? 'ch' : 'en';

  const groupedChapters: Record<string, { label: string; chapters: NonNullable<typeof index>['chapters'] }> = {};
  if (index) {
    for (const ch of index.chapters) {
      const partKey = Object.keys(index.parts).find((k) => {
        const idx = index.chapterIds.indexOf(k);
        const chIdx = index.chapterIds.indexOf(ch.id);
        return chIdx >= idx;
      }) || '__other';
      const partLabel = partKey !== '__other'
        ? index.parts[partKey][langField]
        : langField === 'zh' ? '其他' : 'Other';
      if (!groupedChapters[partKey]) groupedChapters[partKey] = { label: partLabel, chapters: [] };
      groupedChapters[partKey].chapters.push(ch);
    }
  }

  return (
    <div>
      <Header />
      <Sidebar chaptersIndex={index} />
      <main className={`main ${!sidebarOpen ? 'main--sidebar-closed' : ''}`}>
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
          {index && (
            <div className="parts-container">
              {Object.entries(groupedChapters).map(([partKey, { label, chapters }]) => (
                <div key={partKey} className="part-card">
                  <h2 className="part-title">{label}</h2>
                  <ul className="chapter-list">
                    {chapters.map((ch) => (
                      <li key={ch.id} className="chapter-item">
                        <Link to={`/${langPrefix}/${ch.id}`}>
                          {ch.title[langField]}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
