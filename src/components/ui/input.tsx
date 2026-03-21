'use client';

import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const labelVariants = cva(
  'text-sm font-medium leading-tight peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
);

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(labelVariants(), 'mb-2 block text-secondary-700', className)}
    {...props}
  />
));
Label.displayName = LabelPrimitive.Root.displayName;

const inputVariants = cva(
  'flex w-full border-2 bg-white px-4 py-3.5 text-sm text-secondary-900 transition-all duration-200 placeholder:text-secondary-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-secondary-50 disabled:text-secondary-500 disabled:border-secondary-200 read-only:cursor-default read-only:bg-secondary-50 read-only:border-secondary-200 read-only:focus-visible:ring-0 read-only:focus-visible:border-secondary-200',
  {
    variants: {
      variant: {
        default:
          'border-secondary-200 hover:border-secondary-300 focus-visible:border-primary-500 focus-visible:ring-4 focus-visible:ring-primary-500/10',
        error:
          'border-danger-400 focus-visible:border-danger-500 focus-visible:ring-4 focus-visible:ring-danger-500/10',
        success:
          'border-success-400 focus-visible:border-success-500 focus-visible:ring-4 focus-visible:ring-success-500/10',
      },
      inputSize: {
        sm: 'h-10 text-sm rounded-xl',
        md: 'h-12 text-sm rounded-xl',
        lg: 'h-14 text-base rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      inputSize: 'md',
    },
  },
);

export interface InputProps
  extends
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof inputVariants> {
  label?: string;
  error?: string;
  hint?: string;
  /** Decorative icon — rendered on the right, not interactive */
  icon?: React.ReactNode;
  /** Interactive element on the right (e.g. password show/hide toggle) */
  action?: React.ReactNode;
  /** Optional label suffix rendered after the label text (e.g. "(optional)") */
  labelSuffix?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      label,
      error,
      hint,
      variant,
      inputSize,
      id,
      icon,
      action,
      labelSuffix,
      ...props
    },
    ref,
  ) => {
    const inputId = id || props.name;
    const computedVariant = error ? 'error' : variant;
    const hasRightSlot = !!(icon || action);

    return (
      <div className="w-full">
        {label && (
          <Label htmlFor={inputId}>
            {label}
            {props.required && <span className="ml-1 text-danger-500">*</span>}
            {labelSuffix && (
              <span className="ml-1 font-normal text-secondary-400">{labelSuffix}</span>
            )}
          </Label>
        )}
        <div className="relative">
          <input
            type={type}
            id={inputId}
            className={cn(
              inputVariants({ variant: computedVariant, inputSize, className }),
              hasRightSlot && 'pr-12',
            )}
            aria-invalid={!!error || undefined}
            ref={ref}
            {...props}
          />
          {action && <div className="absolute right-4 top-1/2 -translate-y-1/2">{action}</div>}
          {icon && !action && (
            <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-secondary-400">
              {icon}
            </div>
          )}
        </div>
        {error && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-danger-600">
            <svg className="h-4 w-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            {error}
          </p>
        )}
        {hint && !error && <p className="mt-2 text-sm text-secondary-500">{hint}</p>}
      </div>
    );
  },
);
Input.displayName = 'Input';

export { Input, Label, inputVariants, labelVariants };
