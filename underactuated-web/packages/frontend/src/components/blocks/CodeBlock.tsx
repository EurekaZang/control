interface CodeBlockProps {
  language: string;
  source: string;
}

export default function CodeBlock({ language, source }: CodeBlockProps) {
  return (
    <div className="content-block">
      <pre>
        <code className={`language-${language}`}>{source}</code>
      </pre>
    </div>
  );
}
