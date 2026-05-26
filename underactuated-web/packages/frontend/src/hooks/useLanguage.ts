import { useParams } from 'react-router-dom';
import { useAppContext } from '../App';
import type { Language } from '@underactuated/shared';

export function useLanguage() {
  const { lang } = useParams<{ lang?: string }>();
  const { language, setLanguage } = useAppContext();

  const effectiveLang: Language = (lang === 'en' || lang === 'zh') ? lang : language;
  const langField: 'en' | 'zh' = effectiveLang === 'zh' ? 'zh' : 'en';
  const dataLang = effectiveLang === 'zh' ? 'ch' : effectiveLang;
  const langPrefix = effectiveLang === 'zh' ? 'ch' : effectiveLang;

  return {
    language: effectiveLang,
    setLanguage,
    langField,
    dataLang,
    langPrefix,
  };
}
