'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { CreditCard } from 'lucide-react';

// Card Number Input - formats as 4 4 4 4
export interface FormattedCardInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  error?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onValueChange?: (value: string) => void;
}

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  const groups = digits.match(/.{1,4}/g);
  return groups ? groups.join(' ') : '';
}

function detectCardType(number: string): string {
  const digits = number.replace(/\D/g, '');
  if (/^4/.test(digits)) return 'visa';
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'mastercard';
  if (/^3[47]/.test(digits)) return 'amex';
  if (/^(9792|65|64[4-9]|6011)/.test(digits)) return 'troy';
  return 'unknown';
}

const FormattedCardInput = React.forwardRef<HTMLInputElement, FormattedCardInputProps>(
  ({ className, label, error, onChange, onValueChange, value, ...props }, ref) => {
    const [displayValue, setDisplayValue] = React.useState(() =>
      formatCardNumber(String(value || ''))
    );
    const cardType = detectCardType(displayValue);

    React.useEffect(() => {
      if (value !== undefined) {
        setDisplayValue(formatCardNumber(String(value)));
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const formatted = formatCardNumber(raw);
      setDisplayValue(formatted);
      const rawDigits = raw.replace(/\D/g, '').slice(0, 16);
      const syntheticEvent = {
        ...e,
        target: { ...e.target, value: rawDigits, name: e.target.name },
      } as React.ChangeEvent<HTMLInputElement>;
      onChange?.(syntheticEvent);
      onValueChange?.(rawDigits);
    };

    const id = props.id || props.name;

    const cardBrandColors: Record<string, string> = {
      visa: 'text-blue-600',
      mastercard: 'text-orange-500',
      amex: 'text-blue-400',
      troy: 'text-green-600',
      unknown: 'text-foreground-muted',
    };

    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={id} className="text-sm font-medium text-foreground">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            type="text"
            inputMode="numeric"
            id={id}
            ref={ref}
            value={displayValue}
            onChange={handleChange}
            placeholder="0000 0000 0000 0000"
            maxLength={19}
            className={cn(
              'flex h-11 w-full rounded-lg border border-warm-stone/30 bg-white pl-11 pr-4 py-2.5 text-sm tracking-[0.15em] font-mono ring-offset-background placeholder:text-foreground-muted placeholder:tracking-[0.15em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:border-gold disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200',
              error && 'border-error focus-visible:ring-error/50',
              className
            )}
            {...props}
          />
          <CreditCard
            className={cn(
              'absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 transition-colors',
              cardBrandColors[cardType]
            )}
          />
          {cardType !== 'unknown' && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold uppercase tracking-wider text-foreground-muted">
              {cardType === 'visa' && 'VISA'}
              {cardType === 'mastercard' && 'MC'}
              {cardType === 'amex' && 'AMEX'}
              {cardType === 'troy' && 'TROY'}
            </span>
          )}
        </div>
        {error && <p className="text-xs text-error mt-1">{error}</p>}
      </div>
    );
  }
);
FormattedCardInput.displayName = 'FormattedCardInput';

// Expiry Date Input - formats as MM/YY
export interface FormattedExpiryInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  error?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const FormattedExpiryInput = React.forwardRef<HTMLInputElement, FormattedExpiryInputProps>(
  ({ className, label, error, onChange, value, ...props }, ref) => {
    const [displayValue, setDisplayValue] = React.useState(String(value || ''));

    React.useEffect(() => {
      if (value !== undefined) setDisplayValue(String(value));
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let raw = e.target.value.replace(/\D/g, '').slice(0, 4);
      if (raw.length >= 2) {
        let month = parseInt(raw.slice(0, 2), 10);
        if (month > 12) month = 12;
        if (month < 1 && raw.slice(0, 2) !== '0' && raw.slice(0, 2) !== '00') month = 1;
        raw = String(month).padStart(2, '0') + raw.slice(2);
      }
      let formatted = raw;
      if (raw.length > 2) formatted = raw.slice(0, 2) + '/' + raw.slice(2);
      setDisplayValue(formatted);
      const syntheticEvent = {
        ...e,
        target: { ...e.target, value: formatted, name: e.target.name },
      } as React.ChangeEvent<HTMLInputElement>;
      onChange?.(syntheticEvent);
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
          type="text"
          inputMode="numeric"
          id={id}
          ref={ref}
          value={displayValue}
          onChange={handleChange}
          placeholder="MM/YY"
          maxLength={5}
          className={cn(
            'flex h-11 w-full rounded-lg border border-warm-stone/30 bg-white px-4 py-2.5 text-sm tracking-widest font-mono ring-offset-background placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:border-gold disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200',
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
FormattedExpiryInput.displayName = 'FormattedExpiryInput';

// CVV Input
export interface FormattedCVVInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  error?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const FormattedCVVInput = React.forwardRef<HTMLInputElement, FormattedCVVInputProps>(
  ({ className, label, error, onChange, value, ...props }, ref) => {
    const [displayValue, setDisplayValue] = React.useState(String(value || ''));

    React.useEffect(() => {
      if (value !== undefined) setDisplayValue(String(value));
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
      setDisplayValue(raw);
      const syntheticEvent = {
        ...e,
        target: { ...e.target, value: raw, name: e.target.name },
      } as React.ChangeEvent<HTMLInputElement>;
      onChange?.(syntheticEvent);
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
          type="text"
          inputMode="numeric"
          id={id}
          ref={ref}
          value={displayValue}
          onChange={handleChange}
          placeholder="•••"
          maxLength={4}
          className={cn(
            'flex h-11 w-full rounded-lg border border-warm-stone/30 bg-white px-4 py-2.5 text-sm tracking-[0.3em] font-mono text-center ring-offset-background placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:border-gold disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200',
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
FormattedCVVInput.displayName = 'FormattedCVVInput';

export { FormattedCardInput, FormattedExpiryInput, FormattedCVVInput };
