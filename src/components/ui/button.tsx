import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-250 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        // Primary gold button
        primary:
          'bg-gradient-gold text-white shadow-gold hover:shadow-gold-lg hover:brightness-105',
        // Gold button (alias for primary)
        gold:
          'bg-gradient-gold text-white shadow-gold hover:shadow-gold-lg hover:brightness-105',
        // Secondary outline button
        secondary:
          'bg-white border border-warm-stone text-foreground hover:border-gold hover:text-gold shadow-soft hover:shadow-md',
        // Outline button (alias for secondary)
        outline:
          'bg-white border border-warm-stone text-foreground hover:border-gold hover:text-gold shadow-soft hover:shadow-md',
        // Ghost button
        ghost:
          'hover:bg-gold-subtle hover:text-gold',
        // Subtle button
        subtle:
          'bg-background-secondary text-foreground-secondary hover:bg-warm-sand hover:text-foreground',
        // Dark button for dark backgrounds
        dark:
          'bg-charcoal text-white hover:bg-charcoal-light shadow-soft',
        // Outline on dark
        'dark-outline':
          'border border-white/30 text-white hover:bg-white/10 hover:border-white/50',
        // Link style
        link:
          'text-gold underline-offset-4 hover:underline hover:text-gold-dark',
        // Destructive
        destructive:
          'bg-error text-white hover:bg-error/90 shadow-soft',
        // Default (alias for primary)
        default:
          'bg-gradient-gold text-white shadow-gold hover:shadow-gold-lg hover:brightness-105',
      },
      size: {
        default: 'h-11 px-6 py-2.5',
        sm: 'h-9 px-4 text-xs rounded-md',
        lg: 'h-12 px-8 text-base rounded-xl',
        xl: 'h-14 px-10 text-base rounded-xl',
        '2xl': 'h-16 px-12 text-lg rounded-xl',
        icon: 'h-11 w-11',
        'icon-sm': 'h-9 w-9',
        'icon-lg': 'h-12 w-12',
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
      fullWidth: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, isLoading, children, disabled, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, fullWidth, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <svg
              className="mr-2 h-4 w-4 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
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
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            {children}
          </>
        ) : (
          children
        )}
      </Comp>
    );
  }
);
Button.displayName = 'Button';

export { Button };
