import { useState, useCallback, useEffect } from 'react';
import type { BlockNote, NotesStore, SectionNotes } from '@underactuated/shared';

const STORAGE_KEY = 'underactuated:notes';

function loadNotes(): NotesStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveNotes(notes: NotesStore): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function useNotes() {
  const [notes, setNotes] = useState<NotesStore>(loadNotes);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  const getNote = useCallback(
    (chapterId: string, sectionId: string, blockIndex: number): BlockNote | undefined => {
      return notes[chapterId]?.[sectionId]?.[blockIndex];
    },
    [notes],
  );

  const getSectionNotes = useCallback(
    (chapterId: string, sectionId: string): SectionNotes => {
      return notes[chapterId]?.[sectionId] ?? {};
    },
    [notes],
  );

  const setNote = useCallback(
    (chapterId: string, sectionId: string, blockIndex: number, content: string) => {
      setNotes((prev) => {
        const now = Date.now();
        const chapter = { ...(prev[chapterId] ?? {}) };
        const section = { ...(chapter[sectionId] ?? {}) };
        const existing = section[blockIndex];
        section[blockIndex] = {
          content,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        };
        chapter[sectionId] = section;
        return { ...prev, [chapterId]: chapter };
      });
    },
    [],
  );

  const deleteNote = useCallback(
    (chapterId: string, sectionId: string, blockIndex: number) => {
      setNotes((prev) => {
        const chapter = { ...(prev[chapterId] ?? {}) };
        const section = { ...(chapter[sectionId] ?? {}) };
        delete section[blockIndex];
        if (Object.keys(section).length === 0) {
          delete chapter[sectionId];
        } else {
          chapter[sectionId] = section;
        }
        if (Object.keys(chapter).length === 0) {
          const next = { ...prev };
          delete next[chapterId];
          return next;
        }
        return { ...prev, [chapterId]: chapter };
      });
    },
    [],
  );

  const exportAllNotes = useCallback((): string => {
    return JSON.stringify(notes, null, 2);
  }, [notes]);

  const importNotes = useCallback((json: string): boolean => {
    try {
      const parsed = JSON.parse(json) as NotesStore;
      setNotes(parsed);
      return true;
    } catch {
      return false;
    }
  }, []);

  const getAllNotesCount = useCallback((): number => {
    let count = 0;
    for (const ch of Object.values(notes)) {
      for (const sec of Object.values(ch)) {
        count += Object.keys(sec).length;
      }
    }
    return count;
  }, [notes]);

  return {
    notes,
    getNote,
    getSectionNotes,
    setNote,
    deleteNote,
    exportAllNotes,
    importNotes,
    getAllNotesCount,
  };
}
