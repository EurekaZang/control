import type { LocalizedText } from '@underactuated/shared';

interface YouTubeEmbedProps {
  videoId: string;
  caption?: LocalizedText;
  lang: 'en' | 'zh';
}

export default function YouTubeEmbed({ videoId, caption, lang }: YouTubeEmbedProps) {
  return (
    <div className="content-block content-block--image">
      <iframe
        width="560"
        height="315"
        src={`https://www.youtube.com/embed/${videoId}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title={caption?.[lang] || 'YouTube video'}
      />
      {caption && <figcaption>{caption[lang]}</figcaption>}
    </div>
  );
}
