import { ReactNode } from 'react';
import { CopyButton } from './CopyButton';

interface InlineCodeProps {
  children: ReactNode;
  className?: string;
}

export function InlineCode({ children, className = '' }: InlineCodeProps) {
  return (
    <code
      className={`
        px-1.5 py-0.5 rounded text-sm font-mono
        bg-ag-surface text-ag-accent border border-ag-border
        ${className}
      `}
    >
      {children}
    </code>
  );
}

interface CodeBlockProps {
  children: string;
  language?: string;
  showLineNumbers?: boolean;
  showCopy?: boolean;
  className?: string;
}

export function CodeBlock({
  children,
  language,
  showLineNumbers = false,
  showCopy = true,
  className = '',
}: CodeBlockProps) {
  const lines = children.split('\n');

  return (
    <div className={`relative group ${className}`}>
      {language && (
        <div className="absolute top-2 left-3 text-xs text-ag-muted font-mono">{language}</div>
      )}
      {showCopy && (
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <CopyButton text={children} label="" successLabel="" />
        </div>
      )}
      <pre
        className={`
          bg-ag-bg-tertiary border border-ag-border rounded-lg
          p-4 overflow-x-auto
          ${language ? 'pt-8' : ''}
        `}
      >
        <code className="text-sm font-mono text-ag-text">
          {showLineNumbers ? (
            <table className="border-collapse">
              <tbody>
                {lines.map((line, index) => (
                  <tr key={index}>
                    <td className="pr-4 text-right text-ag-muted select-none w-8">{index + 1}</td>
                    <td className="whitespace-pre">{line}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            children
          )}
        </code>
      </pre>
    </div>
  );
}
