import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Language } from '@underactuated/shared';
import { useAppContext } from '../App';
import { useChaptersIndex, useChapter } from '../hooks/useContent';
import { useLanguage } from '../hooks/useLanguage';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ContentArea from '../components/blocks/ContentArea';
import RightPanel from '../components/RightPanel';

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

  useEffect(() => {
    if (lang === 'en' || lang === 'zh') {
      setLanguage(lang as Language);
    }
  }, [lang, setLanguage]);

  const section = chapter?.sections.find((s) => s.id === sectionId);

  return (
    <div>
      <Header />
      <Sidebar
        chaptersIndex={index}
        activeChapterId={chapterId}
        activeSectionId={sectionId}
        sections={chapter?.sections}
      />
      <RightPanel references={chapter?.references} />
      <main className="main">
        <div className="main__content">
          {loading && <p>Loading...</p>}
          {chapter && section && (
            <>
              <Link to={`/${langPrefix}/${chapterId}`}>
                {chapter.title[langField]}
              </Link>
              <ContentArea section={section} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
