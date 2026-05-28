import { useEffect, useRef } from 'react';
import type { CustomBlock as CustomBlockType } from '@underactuated/shared';
import { useLanguage } from '../../hooks/useLanguage';
import ParagraphBlock from './ParagraphBlock';
import MathBlock from './MathBlock';
import ImageBlock from './ImageBlock';
import YouTubeEmbed from './YouTubeEmbed';
import CodeBlock from './CodeBlock';
import ReferenceBlock from './ReferenceBlock';

const LABEL_DISPLAY: Record<string, string> = {
  definition: 'Definition',
  example: 'Example',
  exercise: 'Exercise',
  theorem: 'Theorem',
};

const LABEL_DISPLAY_ZH: Record<string, string> = {
  definition: '定义',
  example: '例题',
  exercise: '练习',
  theorem: '定理',
};

function InnerBlock({ block }: { block: CustomBlockType['content'][number] }) {
  const { langField } = useLanguage();

  switch (block.type) {
    case 'paragraph':
      return <ParagraphBlock en={block.en} zh={block.zh} lang={langField} />;
    case 'math':
      return <MathBlock latex={block.latex} />;
    case 'image':
      return <ImageBlock src={block.src} width={block.width} caption={block.caption} id={block.id} lang={langField} />;
    case 'youtube':
      return <YouTubeEmbed videoId={block.videoId} caption={block.caption} lang={langField} />;
    case 'code':
      return <CodeBlock language={block.language} source={block.source} />;
    case 'reference':
      return <ReferenceBlock key_={block.key} title={block.title} lang={langField} />;
    case 'drake':
      return <div className="content-block"><p><em>[Drake simulation widget]</em></p></div>;
    default:
      return null;
  }
}

interface Props {
  block: CustomBlockType;
}

export default function CustomBlockComponent({ block }: Props) {
  const { langField } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  const label = langField === 'zh'
    ? (LABEL_DISPLAY_ZH[block.label] || block.label)
    : (LABEL_DISPLAY[block.label] || block.label);
  const title = block.title[langField] || block.title.en;

  useEffect(() => {
    if (ref.current) {
      window.MathJax?.typeset?.([ref.current]);
    }
  });

  return (
    <div className={`custom-block custom-block--${block.label}`} ref={ref}>
      <div className="custom-block__header">
        <span className="custom-block__label">{label}</span>
        {title && <span className="custom-block__title">{title}</span>}
      </div>
      <div className="custom-block__body">
        {block.content.map((inner, i) => (
          <InnerBlock key={i} block={inner} />
        ))}
      </div>
    </div>
  );
}
