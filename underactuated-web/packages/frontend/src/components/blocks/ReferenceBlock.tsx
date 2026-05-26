import type { LocalizedText } from '@underactuated/shared';

interface ReferenceBlockProps {
  key_: string;
  title?: LocalizedText;
  lang: 'en' | 'zh';
}

export default function ReferenceBlock({ key_, title, lang }: ReferenceBlockProps) {
  return (
    <div className="content-block">
      <a href={`#ref-${key_}`}>
        [{key_}]
      </a>
      {title && <> {title[lang]}</>}
    </div>
  );
}
