import { useState, useRef, useEffect } from 'react';
import { useNotesContext } from '../NotesContext';

interface NoteEditorProps {
  chapterId: string;
  sectionId: string;
  blockIndex: number;
  isEditing: boolean;
  setIsEditing: (editing: boolean) => void;
}

export default function NoteEditor({
  chapterId,
  sectionId,
  blockIndex,
  isEditing,
  setIsEditing,
}: NoteEditorProps) {
  const { getNote, setNote, deleteNote } = useNotesContext();
  const note = getNote(chapterId, sectionId, blockIndex);
  const [draft, setDraft] = useState(note?.content ?? '');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(draft.length, draft.length);
    }
  }, [isEditing]);

  useEffect(() => {
    setDraft(note?.content ?? '');
  }, [note?.content]);

  const handleSave = () => {
    const trimmed = draft.trim();
    if (trimmed) {
      setNote(chapterId, sectionId, blockIndex, trimmed);
    } else if (note) {
      deleteNote(chapterId, sectionId, blockIndex);
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    deleteNote(chapterId, sectionId, blockIndex);
    setDraft('');
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === 'Escape') {
      setDraft(note?.content ?? '');
      setIsEditing(false);
    }
  };

  if (!note && !isEditing) return null;

  if (!isEditing && note) {
    return (
      <div className="note-display" onClick={() => setIsEditing(true)}>
        <div className="note-display__content">{note.content}</div>
        <div className="note-display__meta">
          {new Date(note.updatedAt).toLocaleDateString()}
        </div>
      </div>
    );
  }

  return (
    <div className="note-editor">
      <textarea
        ref={textareaRef}
        className="note-editor__textarea"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Write a note..."
        rows={3}
      />
      <div className="note-editor__actions">
        <button className="note-editor__btn note-editor__btn--save" onClick={handleSave}>
          Save
        </button>
        {note && (
          <button className="note-editor__btn note-editor__btn--delete" onClick={handleDelete}>
            Delete
          </button>
        )}
        <button
          className="note-editor__btn note-editor__btn--cancel"
          onClick={() => {
            setDraft(note?.content ?? '');
            setIsEditing(false);
          }}
        >
          Cancel
        </button>
        <span className="note-editor__hint">Ctrl+Enter to save, Esc to cancel</span>
      </div>
    </div>
  );
}
