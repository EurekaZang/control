import { Link } from 'react-router-dom';
import type { ChaptersIndex, ChapterMeta } from '@underactuated/shared';
import { useLanguage } from '../hooks/useLanguage';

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

  if (!chaptersIndex) return null;

  const grouped: Record<string, ChapterMeta[]> = {};
  for (const ch of chaptersIndex.chapters) {
    const part = chaptersIndex.parts[ch.id] || 'Other';
    if (!grouped[part]) grouped[part] = [];
    grouped[part].push(ch);
  }

  return (
    <nav className="sidebar">
      {Object.entries(grouped).map(([part, chapters]) => (
        <div key={part}>
          <div className="sidebar__section">{part}</div>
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
