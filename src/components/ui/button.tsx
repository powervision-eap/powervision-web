import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const buttonVariants = cva(
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-500/20 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 overflow-hidden group',
  {
    variants: {
      variant: {
        primary:
          'bg-primary-600 text-ivory hover:bg-primary-700 hover:shadow-lg hover:shadow-primary-600/25 active:scale-[0.98]',
        secondary:
          'bg-secondary-100 text-secondary-900 hover:bg-secondary-200 hover:shadow-md hover:shadow-secondary-200/50 active:bg-secondary-300 active:scale-[0.98]',
        danger:
          'bg-danger-500 text-ivory hover:bg-danger-600 hover:shadow-lg hover:shadow-danger-500/25 active:scale-[0.98]',
        success:
          'bg-success-500 text-ivory hover:bg-success-600 hover:shadow-lg hover:shadow-success-500/25 active:scale-[0.98]',
        warning: 'bg-warning-500 text-ivory hover:bg-warning-600 active:scale-[0.98]',
        ghost: 'text-secondary-700 hover:bg-secondary-100 active:bg-secondary-200',
        link: 'text-primary-600 underline-offset-4 hover:underline hover:text-primary-700',
        outline:
          'border-2 border-secondary-200 bg-ivory text-secondary-700 hover:bg-secondary-50 hover:border-secondary-300 hover:shadow-lg hover:shadow-secondary-200/50 active:scale-[0.98]',
      },
      size: {
        xs: 'h-8 px-3 text-xs rounded-xl',
        sm: 'h-9 px-4 text-sm rounded-xl',
        md: 'h-11 px-5 text-sm rounded-xl',
        lg: 'h-12 px-6 text-base rounded-xl',
        xl: 'h-14 px-8 text-base rounded-xl',
        icon: 'h-11 w-11 rounded-xl',
        'icon-sm': 'h-9 w-9 rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      isLoading,
      loadingText,
      fullWidth,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    const isPrimary =
      variant === 'primary' || variant === 'danger' || variant === 'success' || !variant;

    // When asChild is true, Slot expects exactly one child - pass through directly
    if (asChild) {
      return (
        <Comp
          className={cn(buttonVariants({ variant, size }), fullWidth && 'w-full', className)}
          ref={ref}
          {...props}
        >
          {children}
        </Comp>
      );
    }

    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), fullWidth && 'w-full', className)}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {/* Shine effect for primary variants */}
        {isPrimary && (
          <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
        )}

        <span className="relative flex items-center justify-center gap-2">
          {isLoading && (
            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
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
          )}
          {isLoading && loadingText ? loadingText : children}
        </span>
      </Comp>
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
