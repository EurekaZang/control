import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Language } from '@underactuated/shared';
import { useAppContext } from '../App';
import { useChaptersIndex, useChapter } from '../hooks/useContent';
import { useLanguage } from '../hooks/useLanguage';
import { useNotesContext } from '../NotesContext';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

export default function ChapterPage() {
  const { lang, chapterId } = useParams<{ lang: string; chapterId: string }>();
  const { setLanguage } = useAppContext();
  const { langField, langPrefix } = useLanguage();
  const { index } = useChaptersIndex();
  const { chapter, loading } = useChapter(chapterId);
  const { sidebarOpen } = useNotesContext();

  useEffect(() => {
    if (lang === 'en') {
      setLanguage('en');
    } else if (lang === 'zh' || lang === 'ch') {
      setLanguage('zh');
    }
  }, [lang, setLanguage]);

  return (
    <div>
      <Header />
      <Sidebar
        chaptersIndex={index}
        activeChapterId={chapterId}
      />
      <main className={`main ${!sidebarOpen ? 'main--sidebar-closed' : ''}`}>
        <div className="main__content">
          {loading && <p>Loading...</p>}
          {chapter && (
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
          )}
        </div>
      </main>
    </div>
  );
}
