import { useState, useEffect, useCallback } from 'react';
import type { SearchDocument, SearchResult } from '@underactuated/shared';
import { useAppContext } from '../App';

export function useSearch() {
  const { language } = useAppContext();
  const [documents, setDocuments] = useState<SearchDocument[]>([]);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const dataLang = language === 'zh' ? 'ch' : language;
    fetch(`/${dataLang}/search.json`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: SearchDocument[]) => setDocuments(data))
      .catch(() => setDocuments([]));
  }, [language]);

  const search = useCallback(
    (q: string) => {
      setQuery(q);
      if (!q.trim()) {
        setResults([]);
        return;
      }

      setLoading(true);
      const lower = q.toLowerCase();
      const matches: SearchResult[] = [];

      for (const doc of documents) {
        const titleMatch = doc.title.toLowerCase().includes(lower);
        const contentMatch = doc.content.toLowerCase().includes(lower);

        if (titleMatch || contentMatch) {
          const snippetStart = Math.max(
            0,
            doc.content.toLowerCase().indexOf(lower) - 50
          );
          const snippetEnd = Math.min(
            doc.content.length,
            snippetStart + 150
          );
          matches.push({
            chapterId: doc.chapterId,
            sectionId: doc.sectionId,
            title: doc.title,
            snippet: doc.content.slice(snippetStart, snippetEnd),
          });
        }

        if (matches.length >= 20) break;
      }

      setResults(matches);
      setLoading(false);
    },
    [documents]
  );

  return { query, results, loading, search };
}
