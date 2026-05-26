import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    MathJax?: { typeset?: (elements?: HTMLElement[]) => void };
  }
}

interface MathBlockProps {
  latex: string;
}

export default function MathBlock({ latex }: MathBlockProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.textContent = `$$${latex}$$`;
      window.MathJax?.typeset?.([ref.current]);
    }
  }, [latex]);

  return <div className="content-block" ref={ref} />;
}
