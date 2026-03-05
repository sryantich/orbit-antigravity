import { ReactNode } from 'react';

interface TableProps {
  children: ReactNode;
  className?: string;
}

export function Table({ children, className = '' }: TableProps) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full text-sm text-left">{children}</table>
    </div>
  );
}

interface TableHeadProps {
  children: ReactNode;
  className?: string;
}

export function TableHead({ children, className = '' }: TableHeadProps) {
  return (
    <thead className={`text-xs uppercase text-ag-muted bg-ag-surface ${className}`}>
      {children}
    </thead>
  );
}

interface TableBodyProps {
  children: ReactNode;
  className?: string;
}

export function TableBody({ children, className = '' }: TableBodyProps) {
  return <tbody className={`divide-y divide-ag-border ${className}`}>{children}</tbody>;
}

interface TableRowProps {
  children: ReactNode;
  onClick?: () => void;
  selected?: boolean;
  className?: string;
}

export function TableRow({ children, onClick, selected = false, className = '' }: TableRowProps) {
  return (
    <tr
      onClick={onClick}
      className={`
        bg-ag-bg-secondary
        ${onClick ? 'cursor-pointer hover:bg-ag-surface' : ''}
        ${selected ? 'bg-ag-accent/10' : ''}
        ${className}
      `}
    >
      {children}
    </tr>
  );
}

interface TableHeaderProps {
  children: ReactNode;
  sortable?: boolean;
  sorted?: 'asc' | 'desc' | null;
  onSort?: () => void;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

const alignClasses = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export function TableHeader({
  children,
  sortable = false,
  sorted = null,
  onSort,
  align = 'left',
  className = '',
}: TableHeaderProps) {
  return (
    <th
      scope="col"
      className={`
        px-4 py-3 font-medium
        ${alignClasses[align]}
        ${sortable ? 'cursor-pointer select-none hover:bg-ag-border/50' : ''}
        ${className}
      `}
      onClick={sortable ? onSort : undefined}
    >
      <div className="flex items-center gap-1">
        {children}
        {sortable && (
          <span className="inline-flex flex-col">
            <svg
              className={`h-3 w-3 ${sorted === 'asc' ? 'text-ag-accent' : 'text-ag-muted/50'}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M10 5l-5 5h10l-5-5z" />
            </svg>
            <svg
              className={`h-3 w-3 -mt-1 ${sorted === 'desc' ? 'text-ag-accent' : 'text-ag-muted/50'}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M10 15l5-5H5l5 5z" />
            </svg>
          </span>
        )}
      </div>
    </th>
  );
}

interface TableCellProps {
  children: ReactNode;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

export function TableCell({ children, align = 'left', className = '' }: TableCellProps) {
  return (
    <td className={`px-4 py-3 text-ag-text ${alignClasses[align]} ${className}`}>{children}</td>
  );
}

interface TableEmptyProps {
  children?: ReactNode;
  colSpan: number;
  className?: string;
}

export function TableEmpty({
  children = 'No data available',
  colSpan,
  className = '',
}: TableEmptyProps) {
  return (
    <tr>
      <td colSpan={colSpan} className={`px-4 py-8 text-center text-ag-muted ${className}`}>
        {children}
      </td>
    </tr>
  );
}
