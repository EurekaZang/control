import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppContext } from '../App';
import { useChaptersIndex, useChapter } from '../hooks/useContent';
import { useLanguage } from '../hooks/useLanguage';
import { useNotesContext } from '../NotesContext';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ContentArea from '../components/blocks/ContentArea';
import NotesPanel from '../components/NotesPanel';

export default function SectionPage() {
  const { lang, chapterId, sectionId } = useParams<{
    lang: string;
    chapterId: string;
    sectionId: string;
  }>();
  const { setLanguage } = useAppContext();
  const { langField, langPrefix } = useLanguage();
  const { index } = useChaptersIndex();
  const { chapter, loading } = useChapter(chapterId);
  const { notesPanelOpen, sidebarOpen } = useNotesContext();

  useEffect(() => {
    if (lang === 'en') {
      setLanguage('en');
    } else if (lang === 'zh' || lang === 'ch') {
      setLanguage('zh');
    }
  }, [lang, setLanguage]);

  const section = chapter?.sections.find((s) => s.id === sectionId);

  if (!chapterId || !sectionId) return null;

  return (
    <div>
      <Header />
      <Sidebar
        chaptersIndex={index}
        activeChapterId={chapterId}
        activeSectionId={sectionId}
        sections={chapter?.sections}
      />
      {notesPanelOpen && section && (
        <NotesPanel
          chapterId={chapterId}
          section={section}
        />
      )}
      <main className={`main ${notesPanelOpen ? 'main--notes-open' : ''} ${!sidebarOpen ? 'main--sidebar-closed' : ''}`}>
        <div className="main__content">
          {loading && <p>Loading...</p>}
          {chapter && section && (
            <>
              <Link to={`/${langPrefix}/${chapterId}`}>
                {chapter.title[langField]}
              </Link>
              <ContentArea
                section={section}
                chapterId={chapterId}
                sectionId={sectionId}
                references={chapter.references}
              />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
