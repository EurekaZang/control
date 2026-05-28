import { useParams } from 'react-router-dom';
import { useAppContext } from '../App';
import type { Language } from '@underactuated/shared';

export function useLanguage() {
  const { lang } = useParams<{ lang?: string }>();
  const { language, setLanguage } = useAppContext();

  // Normalize URL prefix 'ch' or 'zh' to the internal language code 'zh'
  const urlLang: Language | null = 
    lang === 'en' ? 'en' :
    (lang === 'zh' || lang === 'ch') ? 'zh' :
    null;

  const effectiveLang: Language = urlLang || language;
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
