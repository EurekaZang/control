import { useState, useEffect } from 'react';
import type { Chapter, ChaptersIndex } from '@underactuated/shared';
import { useAppContext } from '../App';

export function useChaptersIndex() {
  const { language } = useAppContext();
  const [index, setIndex] = useState<ChaptersIndex | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const dataLang = language === 'zh' ? 'ch' : language;
    fetch(`/${dataLang}/chapters.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch chapters: ${res.status}`);
        return res.json();
      })
      .then((data: ChaptersIndex) => {
        setIndex(data);
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [language]);

  return { index, loading, error };
}

export function useChapter(chapterId: string | undefined) {
  const { language } = useAppContext();
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!chapterId) return;
    setLoading(true);
    const dataLang = language === 'zh' ? 'ch' : language;
    fetch(`/${dataLang}/${chapterId}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch chapter: ${res.status}`);
        return res.json();
      })
      .then((data: Chapter) => {
        setChapter(data);
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [chapterId, language]);

  return { chapter, loading, error };
}
