import { useState, useCallback } from 'react';
import { toast } from '../components/Toast';

interface UseCopyToClipboardResult {
  copy: (text: string) => Promise<boolean>;
  copied: boolean;
  error: Error | null;
}

export function useCopyToClipboard(resetDelay: number = 2000): UseCopyToClipboardResult {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      if (!navigator.clipboard) {
        const err = new Error('Clipboard API not available');
        setError(err);
        toast('Failed to copy: Clipboard not available', 'error');
        return false;
      }

      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setError(null);
        toast('Copied to clipboard', 'success');

        setTimeout(() => setCopied(false), resetDelay);
        return true;
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Copy failed');
        setError(error);
        setCopied(false);
        toast('Failed to copy to clipboard', 'error');
        return false;
      }
    },
    [resetDelay]
  );

  return { copy, copied, error };
}
