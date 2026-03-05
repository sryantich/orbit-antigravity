import { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border border-dashed border-ag-border p-8 text-center">
      {icon && <div className="mb-4 text-4xl text-ag-muted">{icon}</div>}
      <h3 className="mb-2 text-lg font-semibold text-ag-text">{title}</h3>
      {description && <p className="mb-4 max-w-sm text-sm text-ag-muted">{description}</p>}
      {action && (
        <button
          onClick={action.onClick}
          className="rounded-md bg-ag-accent px-4 py-2 text-sm font-medium text-ag-bg transition-colors hover:bg-ag-accent/80"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
