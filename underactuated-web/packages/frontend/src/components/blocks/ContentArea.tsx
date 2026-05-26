import type { Section, ContentBlock as ContentBlockType } from '@underactuated/shared';
import { useLanguage } from '../../hooks/useLanguage';
import ParagraphBlock from './ParagraphBlock';
import MathBlock from './MathBlock';
import ImageBlock from './ImageBlock';
import YouTubeEmbed from './YouTubeEmbed';
import CodeBlock from './CodeBlock';
import ReferenceBlock from './ReferenceBlock';

function ContentBlockRenderer({ block }: { block: ContentBlockType }) {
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

interface ContentAreaProps {
  section: Section;
}

function SectionRenderer({ section }: { section: Section }) {
  const { langField } = useLanguage();

  return (
    <div id={section.id}>
      <h2 className="section-title">{section.title[langField]}</h2>
      {section.content.map((block, i) => (
        <ContentBlockRenderer key={i} block={block} />
      ))}
      {section.subsections?.map((sub) => (
        <SectionRenderer key={sub.id} section={sub} />
      ))}
    </div>
  );
}

export default function ContentArea({ section }: ContentAreaProps) {
  return <SectionRenderer section={section} />;
}
