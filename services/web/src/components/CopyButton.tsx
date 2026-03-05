import { useState } from 'react';
import { useCopyToClipboard } from '../hooks';

interface CopyButtonProps {
  text: string;
  className?: string;
  label?: string;
  successLabel?: string;
}

export function CopyButton({
  text,
  className = '',
  label = 'Copy',
  successLabel = 'Copied!',
}: CopyButtonProps) {
  const { copy, copied } = useCopyToClipboard();
  const [isAnimating, setIsAnimating] = useState(false);

  const handleCopy = async () => {
    setIsAnimating(true);
    await copy(text);
    setTimeout(() => setIsAnimating(false), 200);
  };

  return (
    <button
      onClick={handleCopy}
      className={`
        inline-flex items-center gap-1.5 rounded-md px-2 py-1
        text-xs font-medium transition-all duration-200
        ${
          copied
            ? 'bg-green-500/20 text-green-400'
            : 'bg-ag-surface text-ag-muted hover:bg-ag-border hover:text-ag-text'
        }
        ${isAnimating ? 'scale-95' : 'scale-100'}
        ${className}
      `}
      aria-label={copied ? successLabel : label}
    >
      {copied ? (
        <>
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          {successLabel}
        </>
      ) : (
        <>
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          {label}
        </>
      )}
    </button>
  );
}
