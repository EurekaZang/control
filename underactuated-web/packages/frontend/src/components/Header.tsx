import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useNotesContext } from '../NotesContext';
import LanguageSwitch from './LanguageSwitch';
import SearchBox from './SearchBox';

export default function Header() {
  const { langPrefix, langField } = useLanguage();
  const {
    notesPanelOpen,
    toggleNotesPanel,
    getAllNotesCount,
    sidebarOpen,
    toggleSidebar,
  } = useNotesContext();
  const notesCount = getAllNotesCount();

  return (
    <header className="header">
      <button
        className={`header__sidebar-btn ${sidebarOpen ? 'header__sidebar-btn--active' : ''}`}
        onClick={toggleSidebar}
        title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
        aria-label={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
      >
        <svg width="18" height="18" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1.5 3h13v10h-13V3z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M5.5 3v10" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>
      <div className="header__title">
        <Link to={`/${langPrefix}`}>
          {langField === 'zh' ? '欠驱动机器人学' : 'Underactuated Robotics'}
        </Link>
      </div>
      <nav className="header__nav">
        <SearchBox />
        <button
          className={`header__notes-btn ${notesPanelOpen ? 'header__notes-btn--active' : ''}`}
          onClick={toggleNotesPanel}
          title={notesPanelOpen ? 'Close notes' : 'Open notes'}
        >
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M3 2h10a1 1 0 011 1v10a1 1 0 01-1 1H5.5L2 17V3a1 1 0 011-1z"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <line x1="5" y1="5.5" x2="11" y2="5.5" stroke="currentColor" strokeWidth="1" />
            <line x1="5" y1="8" x2="11" y2="8" stroke="currentColor" strokeWidth="1" />
            <line x1="5" y1="10.5" x2="9" y2="10.5" stroke="currentColor" strokeWidth="1" />
          </svg>
          {notesCount > 0 && <span className="header__notes-count">{notesCount}</span>}
        </button>
        <LanguageSwitch />
        <span className="header__badge">
          Powered by <strong>kaggleyes</strong>
        </span>
      </nav>
    </header>
  );
}
