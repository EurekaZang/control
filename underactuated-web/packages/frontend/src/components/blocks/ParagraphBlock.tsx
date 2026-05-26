import { useEffect, useRef } from 'react';

interface ParagraphBlockProps {
  en: string;
  zh: string;
  lang: 'en' | 'zh';
}

export default function ParagraphBlock({ en, zh, lang }: ParagraphBlockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const html = lang === 'zh' ? zh : en;

  useEffect(() => {
    if (ref.current) {
      window.MathJax?.typeset?.([ref.current]);
    }
  }, [html]);

  return (
    <div
      className="content-block"
      ref={ref}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
