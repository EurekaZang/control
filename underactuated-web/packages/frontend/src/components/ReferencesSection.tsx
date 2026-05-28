import type { ReferenceEntry } from '@underactuated/shared';
import { useLanguage } from '../hooks/useLanguage';

interface ReferencesSectionProps {
  references: ReferenceEntry[];
}

export default function ReferencesSection({ references }: ReferencesSectionProps) {
  const { langField } = useLanguage();

  if (!references || references.length === 0) return null;

  return (
    <section className="references-section" id="references">
      <h2 className="section-title">
        {langField === 'zh' ? '参考文献' : 'References'}
      </h2>
      <div className="references-section__list">
        {references.map((ref) => (
          <div key={ref.id} id={`ref-${ref.id}`} className="reference-item">
            <span className="reference-item__id">[{ref.id}]</span>{' '}
            <span className="reference-item__author">{ref.author}</span>,{' '}
            <span className="reference-item__title">&ldquo;{ref.title},&rdquo;</span>{' '}
            {ref.publisher && <em className="reference-item__publisher">{ref.publisher}</em>}
            {ref.publisher && ', '}
            <span className="reference-item__year">{ref.year}</span>.
          </div>
        ))}
      </div>
    </section>
  );
}
