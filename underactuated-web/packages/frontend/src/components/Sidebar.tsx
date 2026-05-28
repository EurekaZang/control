import { Link } from 'react-router-dom';
import type { ChaptersIndex, ChapterMeta } from '@underactuated/shared';
import { useLanguage } from '../hooks/useLanguage';
import { useNotesContext } from '../NotesContext';

interface SidebarProps {
  chaptersIndex: ChaptersIndex | null;
  activeChapterId?: string;
  activeSectionId?: string;
  sections?: { id: string; title: { en: string; zh: string } }[];
}

export default function Sidebar({
  chaptersIndex,
  activeChapterId,
  activeSectionId,
  sections,
}: SidebarProps) {
  const { langField, langPrefix } = useLanguage();
  const { sidebarOpen } = useNotesContext();

  if (!chaptersIndex) return null;

  const grouped: Record<string, { label: string; chapters: ChapterMeta[] }> = {};
  for (const ch of chaptersIndex.chapters) {
    const partKey = Object.keys(chaptersIndex.parts).find((k) => {
      const idx = chaptersIndex.chapterIds.indexOf(k);
      const chIdx = chaptersIndex.chapterIds.indexOf(ch.id);
      return chIdx >= idx;
    }) || '__other';
    const partLabel = partKey !== '__other'
      ? chaptersIndex.parts[partKey][langField]
      : langField === 'zh' ? '其他' : 'Other';
    if (!grouped[partKey]) grouped[partKey] = { label: partLabel, chapters: [] };
    grouped[partKey].chapters.push(ch);
  }

  return (
    <nav className={`sidebar ${!sidebarOpen ? 'sidebar--closed' : ''}`}>
      {Object.entries(grouped).map(([partKey, { label, chapters }]) => (
        <div key={partKey}>
          <div className="sidebar__section">{label}</div>
          {chapters.map((ch) => (
            <div key={ch.id}>
              <Link
                to={`/${langPrefix}/${ch.id}`}
                className={`sidebar__link ${
                  ch.id === activeChapterId && !activeSectionId
                    ? 'sidebar__link--active'
                    : ''
                }`}
              >
                {ch.title[langField]}
              </Link>
              {ch.id === activeChapterId && sections && (
                <div style={{ paddingLeft: '1rem' }}>
                  {sections.map((s) => (
                    <Link
                      key={s.id}
                      to={`/${langPrefix}/${ch.id}/${s.id}`}
                      className={`sidebar__link ${
                        s.id === activeSectionId ? 'sidebar__link--active' : ''
                      }`}
                    >
                      {s.title[langField]}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </nav>
  );
}
