import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';

export default function LanguageSwitch() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSwitch = (newLang: 'en' | 'zh') => {
    const newPrefix = newLang === 'zh' ? 'ch' : 'en';
    const pathParts = location.pathname.split('/').filter(Boolean);
    
    if (pathParts.length === 0) {
      navigate(`/${newPrefix}`);
    } else {
      const firstPart = pathParts[0];
      if (firstPart === 'en' || firstPart === 'ch' || firstPart === 'zh') {
        pathParts[0] = newPrefix;
        navigate('/' + pathParts.join('/'));
      } else {
        navigate(`/${newPrefix}/${pathParts.join('/')}`);
      }
    }
  };

  return (
    <div className="lang-toggle">
      <button
        className={`lang-toggle__btn ${language === 'en' ? 'lang-toggle__btn--active' : ''}`}
        onClick={() => handleSwitch('en')}
      >
        EN
      </button>
      <button
        className={`lang-toggle__btn ${language === 'zh' ? 'lang-toggle__btn--active' : ''}`}
        onClick={() => handleSwitch('zh')}
      >
        ZH
      </button>
    </div>
  );
}
