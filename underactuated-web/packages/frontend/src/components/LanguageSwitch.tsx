import { useLanguage } from '../hooks/useLanguage';

export default function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="lang-toggle">
      <button
        className={`lang-toggle__btn ${language === 'en' ? 'lang-toggle__btn--active' : ''}`}
        onClick={() => setLanguage('en')}
      >
        EN
      </button>
      <button
        className={`lang-toggle__btn ${language === 'zh' ? 'lang-toggle__btn--active' : ''}`}
        onClick={() => setLanguage('zh')}
      >
        ZH
      </button>
    </div>
  );
}
