import { ReactNode } from 'react';

interface KbdProps {
  children: ReactNode;
  className?: string;
}

export function Kbd({ children, className = '' }: KbdProps) {
  return (
    <kbd
      className={`
        inline-flex items-center justify-center
        min-w-[1.5rem] px-1.5 py-0.5
        text-xs font-mono font-medium
        bg-ag-surface border border-ag-border rounded
        text-ag-muted shadow-sm
        ${className}
      `}
    >
      {children}
    </kbd>
  );
}

interface KeyboardShortcutProps {
  keys: string[];
  className?: string;
}

export function KeyboardShortcut({ keys, className = '' }: KeyboardShortcutProps) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      {keys.map((key, index) => (
        <span key={index} className="inline-flex items-center">
          <Kbd>{formatKey(key)}</Kbd>
          {index < keys.length - 1 && <span className="text-ag-muted mx-0.5">+</span>}
        </span>
      ))}
    </span>
  );
}

function formatKey(key: string): string {
  const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);

  const keyMap: Record<string, string> = {
    ctrl: isMac ? '⌃' : 'Ctrl',
    cmd: isMac ? '⌘' : 'Ctrl',
    meta: isMac ? '⌘' : 'Win',
    alt: isMac ? '⌥' : 'Alt',
    shift: '⇧',
    enter: '↵',
    backspace: '⌫',
    delete: '⌦',
    escape: 'Esc',
    esc: 'Esc',
    tab: '⇥',
    space: '␣',
    up: '↑',
    down: '↓',
    left: '←',
    right: '→',
  };

  const lowerKey = key.toLowerCase();
  return keyMap[lowerKey] || key.toUpperCase();
}
