import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { useNotes } from './hooks/useNotes';

interface NotesContextType {
  getNote: ReturnType<typeof useNotes>['getNote'];
  getSectionNotes: ReturnType<typeof useNotes>['getSectionNotes'];
  setNote: ReturnType<typeof useNotes>['setNote'];
  deleteNote: ReturnType<typeof useNotes>['deleteNote'];
  exportAllNotes: ReturnType<typeof useNotes>['exportAllNotes'];
  importNotes: ReturnType<typeof useNotes>['importNotes'];
  getAllNotesCount: ReturnType<typeof useNotes>['getAllNotesCount'];
  notesPanelOpen: boolean;
  setNotesPanelOpen: (open: boolean) => void;
  toggleNotesPanel: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

const NotesContext = createContext<NotesContextType | null>(null);

export function NotesProvider({ children }: { children: ReactNode }) {
  const notesApi = useNotes();
  const [notesPanelOpen, setNotesPanelOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleNotesPanel = () => setNotesPanelOpen((prev) => !prev);
  const toggleSidebar = () => setSidebarOpen((prev) => !prev);

  return (
    <NotesContext.Provider
      value={{
        ...notesApi,
        notesPanelOpen,
        setNotesPanelOpen,
        toggleNotesPanel,
        sidebarOpen,
        setSidebarOpen,
        toggleSidebar,
      }}
    >
      {children}
    </NotesContext.Provider>
  );
}

export function useNotesContext(): NotesContextType {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error('useNotesContext must be used within NotesProvider');
  return ctx;
}
