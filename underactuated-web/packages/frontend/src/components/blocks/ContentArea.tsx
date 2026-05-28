import type { Section, ContentBlock as ContentBlockType, ReferenceEntry } from '@underactuated/shared';
import { useLanguage } from '../../hooks/useLanguage';
import ParagraphBlock from './ParagraphBlock';
import MathBlock from './MathBlock';
import ImageBlock from './ImageBlock';
import YouTubeEmbed from './YouTubeEmbed';
import CodeBlock from './CodeBlock';
import ReferenceBlock from './ReferenceBlock';
import CustomBlock from './CustomBlock';
import BlockWrapper from '../BlockWrapper';
import ReferencesSection from '../ReferencesSection';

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
    case 'custom':
      return <CustomBlock block={block} />;
    default:
      return null;
  }
}

interface SectionRendererProps {
  section: Section;
  chapterId: string;
  sectionId: string;
  references?: ReferenceEntry[];
  isTopLevel?: boolean;
}

function SectionRenderer({ section, chapterId, sectionId, references, isTopLevel }: SectionRendererProps) {
  const { langField } = useLanguage();

  return (
    <div id={section.id}>
      <h2 className="section-title">{section.title[langField]}</h2>
      {section.content.map((block, i) => (
        <div key={i} data-block-index={i}>
          <BlockWrapper chapterId={chapterId} sectionId={sectionId} blockIndex={i}>
            <ContentBlockRenderer block={block} />
          </BlockWrapper>
        </div>
      ))}
      {section.subsections?.map((sub) => (
        <SectionRenderer
          key={sub.id}
          section={sub}
          chapterId={chapterId}
          sectionId={sub.id}
        />
      ))}
      {isTopLevel && references && references.length > 0 && (
        <ReferencesSection references={references} />
      )}
    </div>
  );
}

interface ContentAreaProps {
  section: Section;
  chapterId: string;
  sectionId: string;
  references?: ReferenceEntry[];
}

export default function ContentArea({ section, chapterId, sectionId, references }: ContentAreaProps) {
  return (
    <SectionRenderer
      section={section}
      chapterId={chapterId}
      sectionId={sectionId}
      references={references}
      isTopLevel
    />
  );
}
