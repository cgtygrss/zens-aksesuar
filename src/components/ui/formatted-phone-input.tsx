'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface FormattedPhoneInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  error?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onValueChange?: (value: string) => void;
}

function formatPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, '');

  if (digits.startsWith('90')) {
    const rest = digits.slice(2);
    let formatted = '+90';
    if (rest.length > 0) formatted += ' ' + rest.slice(0, 3);
    if (rest.length > 3) formatted += ' ' + rest.slice(3, 6);
    if (rest.length > 6) formatted += ' ' + rest.slice(6, 8);
    if (rest.length > 8) formatted += ' ' + rest.slice(8, 10);
    return formatted;
  }

  if (digits.length === 0) return '';
  if (digits.startsWith('0')) {
    let formatted = '0';
    const rest = digits.slice(1);
    if (rest.length > 0) formatted += ' (' + rest.slice(0, 3);
    if (rest.length >= 3) formatted += ') ';
    if (rest.length > 3) formatted += rest.slice(3, 6);
    if (rest.length > 6) formatted += ' ' + rest.slice(6, 8);
    if (rest.length > 8) formatted += ' ' + rest.slice(8, 10);
    return formatted;
  }

  // Generic international
  let formatted = '+';
  if (digits.length > 0) formatted += digits.slice(0, 2);
  if (digits.length > 2) formatted += ' ' + digits.slice(2, 5);
  if (digits.length > 5) formatted += ' ' + digits.slice(5, 8);
  if (digits.length > 8) formatted += ' ' + digits.slice(8, 10);
  if (digits.length > 10) formatted += ' ' + digits.slice(10, 12);
  return formatted;
}

const FormattedPhoneInput = React.forwardRef<HTMLInputElement, FormattedPhoneInputProps>(
  ({ className, label, error, onChange, onValueChange, value, defaultValue, ...props }, ref) => {
    const [displayValue, setDisplayValue] = React.useState(() =>
      formatPhoneNumber(String(value || defaultValue || ''))
    );

    React.useEffect(() => {
      if (value !== undefined) {
        setDisplayValue(formatPhoneNumber(String(value)));
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const formatted = formatPhoneNumber(raw);
      setDisplayValue(formatted);

      const rawDigits = raw.replace(/\D/g, '');
      const syntheticEvent = {
        ...e,
        target: { ...e.target, value: rawDigits, name: e.target.name },
      } as React.ChangeEvent<HTMLInputElement>;

      onChange?.(syntheticEvent);
      onValueChange?.(rawDigits);
    };

    const id = props.id || props.name;

    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={id} className="text-sm font-medium text-foreground">
            {label}
          </label>
        )}
        <input
          type="tel"
          id={id}
          ref={ref}
          value={displayValue}
          onChange={handleChange}
          placeholder="+90 5XX XXX XX XX"
          className={cn(
            'flex h-11 w-full rounded-lg border border-warm-stone/30 bg-white px-4 py-2.5 text-sm tracking-wide ring-offset-background placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:border-gold disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200',
            error && 'border-error focus-visible:ring-error/50',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-error mt-1">{error}</p>}
      </div>
    );
  }
);

FormattedPhoneInput.displayName = 'FormattedPhoneInput';
export { FormattedPhoneInput };
