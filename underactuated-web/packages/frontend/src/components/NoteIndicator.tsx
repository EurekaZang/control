import { useNotesContext } from '../NotesContext';

interface NoteIndicatorProps {
  chapterId: string;
  sectionId: string;
  blockIndex: number;
  onEdit: () => void;
}

export default function NoteIndicator({ chapterId, sectionId, blockIndex, onEdit }: NoteIndicatorProps) {
  const { getNote } = useNotesContext();
  const note = getNote(chapterId, sectionId, blockIndex);

  return (
    <button
      className={`note-indicator ${note ? 'note-indicator--has-note' : ''}`}
      onClick={(e) => { e.stopPropagation(); onEdit(); }}
      title={note ? 'Edit note' : 'Add note'}
      aria-label={note ? 'Edit note' : 'Add note'}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M3 2h10a1 1 0 011 1v10a1 1 0 01-1 1H5.5L2 17V3a1 1 0 011-1z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
          fill={note ? 'currentColor' : 'none'}
          opacity={note ? 0.15 : 1}
        />
        {note && <circle cx="8" cy="7" r="1" fill="currentColor" opacity={0.6} />}
      </svg>
    </button>
  );
}
