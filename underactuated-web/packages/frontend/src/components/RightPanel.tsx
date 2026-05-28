import type { ReferenceEntry } from '@underactuated/shared';

interface RightPanelProps {
  references?: ReferenceEntry[];
}

export default function RightPanel({ references }: RightPanelProps) {
  if (!references || references.length === 0) return null;

  return (
    <aside className="sidebar-right">
      <div className="sidebar__section">References</div>
      {references.map((ref) => (
        <div key={ref.id} id={`ref-${ref.id}`} className="reference-item">
          <span style={{ fontWeight: 600 }}>[{ref.id}]</span>{' '}
          {ref.author}, &ldquo;{ref.title},&rdquo;{' '}
          {ref.publisher && <em>{ref.publisher}</em>}
          {ref.publisher && ', '}
          {ref.year}.
        </div>
      ))}
    </aside>
  );
}
