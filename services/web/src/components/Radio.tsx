import { forwardRef, InputHTMLAttributes, createContext, useContext, ReactNode } from 'react';

interface RadioGroupContextValue {
  name: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

interface RadioGroupProps {
  children: ReactNode;
  name: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  error?: string;
  className?: string;
}

export function RadioGroup({
  children,
  name,
  value,
  onChange,
  disabled,
  size = 'md',
  label,
  error,
  className = '',
}: RadioGroupProps) {
  return (
    <RadioGroupContext.Provider value={{ name, value, onChange, disabled, size }}>
      <fieldset
        className={className}
        role="radiogroup"
        aria-labelledby={label ? `${name}-label` : undefined}
      >
        {label && (
          <legend id={`${name}-label`} className="text-sm font-medium text-ag-text mb-2">
            {label}
          </legend>
        )}
        <div className="space-y-2">{children}</div>
        {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
      </fieldset>
    </RadioGroupContext.Provider>
  );
}

interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

const labelSizeClasses = {
  sm: 'text-sm',
  md: 'text-sm',
  lg: 'text-base',
};

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      label,
      description,
      size: propSize,
      className = '',
      disabled: propDisabled,
      value,
      id,
      ...props
    },
    ref
  ) => {
    const context = useContext(RadioGroupContext);
    const name = context?.name || props.name;
    const isChecked = context ? context.value === value : props.checked;
    const disabled = propDisabled ?? context?.disabled;
    const size = propSize ?? context?.size ?? 'md';

    const handleChange = () => {
      if (context && value) {
        context.onChange(value as string);
      }
    };

    const radioId = id || `radio-${name}-${value}`;

    return (
      <div className={`flex items-start gap-3 ${className}`}>
        <div className="flex items-center h-5">
          <input
            ref={ref}
            type="radio"
            id={radioId}
            name={name}
            value={value}
            checked={isChecked}
            onChange={context ? handleChange : props.onChange}
            disabled={disabled}
            aria-describedby={description ? `${radioId}-description` : undefined}
            className={`
              ${sizeClasses[size]}
              border-ag-border bg-ag-surface
              text-ag-accent focus:ring-ag-accent focus:ring-offset-ag-bg
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
            {...props}
          />
        </div>
        {(label || description) && (
          <div className="flex-1">
            {label && (
              <label
                htmlFor={radioId}
                className={`
                  font-medium text-ag-text cursor-pointer
                  ${labelSizeClasses[size]}
                  ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                {label}
              </label>
            )}
            {description && (
              <p
                id={`${radioId}-description`}
                className={`text-sm text-ag-muted mt-0.5 ${disabled ? 'opacity-50' : ''}`}
              >
                {description}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }
);

Radio.displayName = 'Radio';
