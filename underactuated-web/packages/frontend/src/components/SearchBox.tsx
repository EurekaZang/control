import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSearch } from '../hooks/useSearch';
import { useLanguage } from '../hooks/useLanguage';

export default function SearchBox() {
  const { query, results, search } = useSearch();
  const { langPrefix } = useLanguage();
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleSearch = (value: string) => {
    search(value);
    setOpen(value.trim().length > 0);
  };

  const handleSelect = () => {
    setOpen(false);
    search('');
    inputRef.current?.blur();
  };

  return (
    <div style={{ position: 'relative' }}>
      <input
        ref={inputRef}
        type="text"
        className="search-input"
        placeholder={langPrefix === 'ch' ? '搜索...' : 'Search...'}
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        onFocus={() => query.trim() && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
      />
      {open && results.length > 0 && (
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
              onClick={handleSelect}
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
      )}
    </div>
  );
}
