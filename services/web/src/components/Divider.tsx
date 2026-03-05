import { ReactNode } from 'react';

interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function Divider({ orientation = 'horizontal', className = '' }: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={`w-px h-full bg-ag-border ${className}`}
      />
    );
  }

  return (
    <hr
      role="separator"
      aria-orientation="horizontal"
      className={`border-0 border-t border-ag-border ${className}`}
    />
  );
}

interface DividerWithTextProps {
  children: ReactNode;
  className?: string;
}

export function DividerWithText({ children, className = '' }: DividerWithTextProps) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="flex-1 border-t border-ag-border" />
      <span className="text-sm text-ag-muted">{children}</span>
      <div className="flex-1 border-t border-ag-border" />
    </div>
  );
}
