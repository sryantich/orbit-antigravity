import { ReactNode } from 'react';

interface FormFieldProps {
  children: ReactNode;
  label?: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

export function FormField({
  children,
  label,
  htmlFor,
  error,
  hint,
  required,
  className = '',
}: FormFieldProps) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-ag-text mb-1.5">
          {label}
          {required && <span className="text-red-400 ml-1">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-sm text-ag-muted mt-1.5">{hint}</p>}
      {error && (
        <p className="text-sm text-red-400 mt-1.5" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface FormSectionProps {
  children: ReactNode;
  title?: string;
  description?: string;
  className?: string;
}

export function FormSection({ children, title, description, className = '' }: FormSectionProps) {
  return (
    <div className={`space-y-4 ${className}`}>
      {(title || description) && (
        <div className="mb-4">
          {title && <h3 className="text-lg font-semibold text-ag-text">{title}</h3>}
          {description && <p className="text-sm text-ag-muted mt-1">{description}</p>}
        </div>
      )}
      {children}
    </div>
  );
}

interface FormActionsProps {
  children: ReactNode;
  align?: 'left' | 'right' | 'center' | 'between';
  className?: string;
}

const alignClasses = {
  left: 'justify-start',
  right: 'justify-end',
  center: 'justify-center',
  between: 'justify-between',
};

export function FormActions({ children, align = 'right', className = '' }: FormActionsProps) {
  return (
    <div
      className={`
        flex items-center gap-3 pt-4
        ${alignClasses[align]}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
