import type { ReferenceEntry } from '@underactuated/shared';

interface RightPanelProps {
  references?: ReferenceEntry[];
}

export default function RightPanel({ references }: RightPanelProps) {
  if (!references || references.length === 0) return null;

  return (
    <aside
      style={{
        position: 'fixed',
        top: 'var(--header-height)',
        right: 0,
        bottom: 0,
        width: '240px',
        padding: '1rem',
        overflowY: 'auto',
        borderLeft: '1px solid var(--color-border)',
        background: 'var(--color-bg)',
        fontSize: '0.75rem',
      }}
    >
      <div className="sidebar__section">References</div>
      {references.map((ref) => (
        <div key={ref.id} id={`ref-${ref.id}`} style={{ marginBottom: '0.75rem' }}>
          <span style={{ fontWeight: 500 }}>[{ref.id}]</span>{' '}
          {ref.author}, &ldquo;{ref.title},&rdquo;{' '}
          {ref.publisher && <em>{ref.publisher}</em>}
          {ref.publisher && ', '}
          {ref.year}.
        </div>
      ))}
    </aside>
  );
}
