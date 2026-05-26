import { Link } from 'react-router-dom';
import type { SearchResult } from '@underactuated/shared';
import { useLanguage } from '../hooks/useLanguage';

interface SearchResultsProps {
  results: SearchResult[];
  onSelect?: () => void;
}

export default function SearchResults({ results, onSelect }: SearchResultsProps) {
  const { langPrefix } = useLanguage();

  if (results.length === 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: '100%',
        right: 0,
        width: '360px',
        maxHeight: '400px',
        overflowY: 'auto',
        background: 'white',
        border: '1px solid var(--color-border)',
        borderRadius: '4px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        zIndex: 200,
      }}
    >
      {results.map((r, i) => (
        <Link
          key={i}
          to={`/${langPrefix}/${r.chapterId}/${r.sectionId}`}
          onClick={onSelect}
          style={{
            display: 'block',
            padding: '0.75rem 1rem',
            borderBottom: '1px solid var(--color-border)',
            color: 'var(--color-text)',
            textDecoration: 'none',
          }}
        >
          <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{r.title}</div>
          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--color-text-secondary)',
              marginTop: '0.25rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {r.snippet}
          </div>
        </Link>
      ))}
    </div>
  );
}
