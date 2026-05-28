import { useState, useRef } from 'react';
import { useNotesContext } from '../NotesContext';
import { useLanguage } from '../hooks/useLanguage';
import type { Section } from '@underactuated/shared';

interface NotesPanelProps {
  chapterId: string;
  section: Section;
}

interface NoteEntry {
  sectionId: string;
  sectionTitle: string;
  blockIndex: number;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export default function NotesPanel({ chapterId, section }: NotesPanelProps) {
  const { getSectionNotes, deleteNote, exportAllNotes, importNotes, getAllNotesCount } = useNotesContext();
  const { langField } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState('');

  // Recursively collect all notes in the section and its subsections
  const collectNotes = (sec: Section): NoteEntry[] => {
    const title = sec.title[langField] || sec.title.en;
    const secNotes = getSectionNotes(chapterId, sec.id);
    const localEntries: NoteEntry[] = Object.entries(secNotes).map(([idx, note]) => ({
      sectionId: sec.id,
      sectionTitle: title,
      blockIndex: Number(idx),
      ...note,
    }));

    let childEntries: NoteEntry[] = [];
    if (sec.subsections) {
      for (const sub of sec.subsections) {
        childEntries = childEntries.concat(collectNotes(sub));
      }
    }

    return [...localEntries, ...childEntries];
  };

  const entries = collectNotes(section).sort((a, b) => a.updatedAt - b.updatedAt);

  const handleExport = () => {
    const json = exportAllNotes();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'underactuated-notes.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importNotes(reader.result as string);
      setImportStatus(ok ? 'Imported successfully' : 'Invalid file format');
      setTimeout(() => setImportStatus(''), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const totalCount = getAllNotesCount();
  const mainTitle = section.title[langField] || section.title.en;

  return (
    <aside className="notes-panel">
      <div className="notes-panel__header">
        <div className="notes-panel__title">Notes</div>
        <div className="notes-panel__actions">
          <button
            className="notes-panel__action-btn"
            onClick={handleExport}
            title="Export all notes"
          >
            Export
          </button>
          <button
            className="notes-panel__action-btn"
            onClick={() => fileInputRef.current?.click()}
            title="Import notes"
          >
            Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
        </div>
      </div>

      {importStatus && <div className="notes-panel__status">{importStatus}</div>}

      {totalCount > 0 && (
        <div className="notes-panel__count">{totalCount} note{totalCount !== 1 ? 's' : ''} total</div>
      )}

      {entries.length > 0 && (
        <div className="notes-panel__section-label">{mainTitle}</div>
      )}

      {entries.length === 0 ? (
        <div className="notes-panel__empty">
          <p>No notes in this section yet.</p>
          <p>Hover over any content block and click the note icon to add one.</p>
        </div>
      ) : (
        <div className="notes-panel__list">
          {entries.map(({ sectionId, sectionTitle, blockIndex, content, updatedAt }) => (
            <div
              key={`${sectionId}-${blockIndex}`}
              className="notes-panel__item"
              onClick={() => {
                const el = document.querySelector(`#${sectionId} [data-block-index="${blockIndex}"]`);
                el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
            >
              <div className="notes-panel__item-content">{content}</div>
              <div className="notes-panel__item-footer">
                <span className="notes-panel__item-meta">
                  {sectionTitle} · Block {blockIndex + 1} · {new Date(updatedAt).toLocaleDateString()}
                </span>
                <button
                  className="notes-panel__item-delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNote(chapterId, sectionId, blockIndex);
                  }}
                  title="Delete note"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
