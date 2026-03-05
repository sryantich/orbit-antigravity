import { forwardRef, InputHTMLAttributes, useState } from 'react';
import { useDebouncedCallback } from '../hooks';

interface SearchInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'onChange' | 'size'
> {
  onSearch?: (value: string) => void;
  onChange?: (value: string) => void;
  debounceMs?: number;
  loading?: boolean;
  onClear?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'h-8 text-sm pl-8 pr-8',
  md: 'h-10 text-sm pl-10 pr-10',
  lg: 'h-12 text-base pl-12 pr-12',
};

const iconSizeClasses = {
  sm: 'h-4 w-4 left-2',
  md: 'h-5 w-5 left-3',
  lg: 'h-5 w-5 left-4',
};

const clearButtonClasses = {
  sm: 'right-2',
  md: 'right-3',
  lg: 'right-4',
};

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      onSearch,
      onChange,
      debounceMs = 300,
      loading = false,
      onClear,
      size = 'md',
      className = '',
      placeholder = 'Search...',
      value: controlledValue,
      ...props
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = useState('');
    const value = controlledValue !== undefined ? String(controlledValue) : internalValue;

    const debouncedSearch = useDebouncedCallback((searchValue: unknown) => {
      onSearch?.(String(searchValue));
    }, debounceMs);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      if (controlledValue === undefined) {
        setInternalValue(newValue);
      }
      onChange?.(newValue);
      debouncedSearch(newValue);
    };

    const handleClear = () => {
      if (controlledValue === undefined) {
        setInternalValue('');
      }
      onChange?.('');
      onSearch?.('');
      onClear?.();
    };

    const showClear = value && value.length > 0;

    return (
      <div className={`relative ${className}`}>
        {/* Search icon */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 text-ag-muted pointer-events-none ${iconSizeClasses[size]}`}
        >
          {loading ? (
            <svg className="animate-spin" fill="none" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          ) : (
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          )}
        </div>

        <input
          ref={ref}
          type="search"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className={`
            w-full rounded-lg border border-ag-border bg-ag-surface
            text-ag-text placeholder-ag-muted
            focus:outline-none focus:ring-2 focus:ring-ag-accent focus:border-transparent
            ${sizeClasses[size]}
          `}
          {...props}
        />

        {/* Clear button */}
        {showClear && (
          <button
            type="button"
            onClick={handleClear}
            className={`absolute top-1/2 -translate-y-1/2 p-1 text-ag-muted hover:text-ag-text transition-colors ${clearButtonClasses[size]}`}
            aria-label="Clear search"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>
    );
  }
);

SearchInput.displayName = 'SearchInput';
