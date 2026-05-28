import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, createContext, useContext } from 'react';
import type { Language } from '@underactuated/shared';
import { NotesProvider } from './NotesContext';
import ChapterPage from './pages/ChapterPage';
import HomePage from './pages/HomePage';
import SectionPage from './pages/SectionPage';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const AppContext = createContext<AppContextType>({
  language: 'en',
  setLanguage: () => {},
});

export function useAppContext() {
  return useContext(AppContext);
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');

  return (
    <AppContext.Provider value={{ language, setLanguage }}>
      <NotesProvider>
      <div className="app">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/:lang" element={<HomePage />} />
          <Route path="/:lang/:chapterId" element={<ChapterPage />} />
          <Route path="/:lang/:chapterId/:sectionId" element={<SectionPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      </NotesProvider>
    </AppContext.Provider>
  );
}
