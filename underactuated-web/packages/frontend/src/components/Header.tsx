import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import LanguageSwitch from './LanguageSwitch';
import SearchBox from './SearchBox';

export default function Header() {
  const { langPrefix } = useLanguage();

  return (
    <header className="header">
      <div className="header__title">
        <Link to={`/${langPrefix}`}>Underactuated Robotics</Link>
      </div>
      <nav className="header__nav">
        <SearchBox />
        <LanguageSwitch />
      </nav>
    </header>
  );
}
