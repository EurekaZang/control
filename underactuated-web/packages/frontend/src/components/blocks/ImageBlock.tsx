import type { LocalizedText } from '@underactuated/shared';

interface ImageBlockProps {
  src: string;
  width?: string;
  caption?: LocalizedText;
  id?: string;
  lang: 'en' | 'zh';
}

export default function ImageBlock({ src, width, caption, id, lang }: ImageBlockProps) {
  return (
    <figure className="content-block content-block--image" id={id}>
      <img
        src={`/assets/${src}`}
        alt={caption?.[lang] || ''}
        style={width ? { width } : undefined}
      />
      {caption && <figcaption>{caption[lang]}</figcaption>}
    </figure>
  );
}
