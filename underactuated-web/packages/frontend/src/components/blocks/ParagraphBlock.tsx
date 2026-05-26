interface ParagraphBlockProps {
  en: string;
  zh: string;
  lang: 'en' | 'zh';
}

export default function ParagraphBlock({ en, zh, lang }: ParagraphBlockProps) {
  return (
    <div className="content-block">
      <p>{lang === 'zh' ? zh : en}</p>
    </div>
  );
}
