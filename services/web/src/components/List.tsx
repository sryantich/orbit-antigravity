import { ReactNode } from 'react';

interface ListProps {
  children: ReactNode;
  className?: string;
}

export function List({ children, className = '' }: ListProps) {
  return (
    <ul className={`divide-y divide-ag-border ${className}`} role="list">
      {children}
    </ul>
  );
}

interface ListItemProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function ListItem({ children, onClick, className = '' }: ListItemProps) {
  const Component = onClick ? 'button' : 'li';

  return (
    <Component
      onClick={onClick}
      className={`
        w-full py-3 px-4 text-left
        ${onClick ? 'hover:bg-ag-surface cursor-pointer transition-colors' : ''}
        ${className}
      `}
    >
      {children}
    </Component>
  );
}

interface ListItemContentProps {
  title: ReactNode;
  description?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
}

export function ListItemContent({
  title,
  description,
  leading,
  trailing,
  className = '',
}: ListItemContentProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {leading && <div className="flex-shrink-0">{leading}</div>}
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-ag-text truncate">{title}</div>
        {description && <div className="text-sm text-ag-muted truncate">{description}</div>}
      </div>
      {trailing && <div className="flex-shrink-0">{trailing}</div>}
    </div>
  );
}

interface DescriptionListProps {
  children: ReactNode;
  className?: string;
}

export function DescriptionList({ children, className = '' }: DescriptionListProps) {
  return <dl className={`space-y-4 ${className}`}>{children}</dl>;
}

interface DescriptionItemProps {
  term: ReactNode;
  children: ReactNode;
  className?: string;
}

export function DescriptionItem({ term, children, className = '' }: DescriptionItemProps) {
  return (
    <div className={className}>
      <dt className="text-sm font-medium text-ag-muted">{term}</dt>
      <dd className="mt-1 text-sm text-ag-text">{children}</dd>
    </div>
  );
}
