import { useEffect, useCallback } from 'react';

type KeyModifier = 'ctrl' | 'alt' | 'shift' | 'meta';
type KeyCombo = {
  key: string;
  modifiers?: KeyModifier[];
};

export function useKeyboardShortcut(
  keyCombo: KeyCombo | KeyCombo[],
  callback: (event: KeyboardEvent) => void,
  enabled: boolean = true
) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      const combos = Array.isArray(keyCombo) ? keyCombo : [keyCombo];

      for (const combo of combos) {
        const { key, modifiers = [] } = combo;

        const keyMatches = event.key.toLowerCase() === key.toLowerCase();
        const ctrlMatches = modifiers.includes('ctrl') === (event.ctrlKey || event.metaKey);
        const altMatches = modifiers.includes('alt') === event.altKey;
        const shiftMatches = modifiers.includes('shift') === event.shiftKey;

        if (keyMatches && ctrlMatches && altMatches && shiftMatches) {
          event.preventDefault();
          callback(event);
          return;
        }
      }
    },
    [keyCombo, callback, enabled]
  );

  useEffect(() => {
    if (!enabled) return;

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown, enabled]);
}

// Common shortcuts
export function useEscapeKey(callback: () => void, enabled: boolean = true) {
  useKeyboardShortcut({ key: 'Escape' }, callback, enabled);
}

export function useEnterKey(callback: () => void, enabled: boolean = true) {
  useKeyboardShortcut({ key: 'Enter' }, callback, enabled);
}

export function useSaveShortcut(callback: () => void, enabled: boolean = true) {
  useKeyboardShortcut({ key: 's', modifiers: ['ctrl'] }, callback, enabled);
}

export function useSearchShortcut(callback: () => void, enabled: boolean = true) {
  useKeyboardShortcut({ key: 'k', modifiers: ['ctrl'] }, callback, enabled);
}
