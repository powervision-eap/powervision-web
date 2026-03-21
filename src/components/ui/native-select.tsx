'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';
import { Label } from './input';

export const nativeSelectVariants = cva(
  'flex w-full border-2 bg-white px-4 text-sm cursor-pointer transition-all duration-200 appearance-none focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-secondary-50 disabled:text-secondary-500 disabled:border-secondary-200',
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
      selectSize: {
        sm: 'h-10 rounded-xl',
        md: 'h-12 rounded-xl',
        lg: 'h-14 rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      selectSize: 'md',
    },
  },
);

export interface NativeSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement>, VariantProps<typeof nativeSelectVariants> {
  error?: string;
}

const NativeSelect = React.forwardRef<HTMLSelectElement, NativeSelectProps>(
  ({ className, variant, selectSize, error, id, children, ...props }, ref) => {
    const selectId = id || props.name;
    const computedVariant = error ? 'error' : variant;

    return (
      <div className="relative w-full">
        <select
          id={selectId}
          ref={ref}
          className={cn(
            nativeSelectVariants({ variant: computedVariant, selectSize }),
            'pr-10',
            className,
          )}
          aria-invalid={!!error || undefined}
          {...props}
        >
          {children}
        </select>
        {/* Chevron icon */}
        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    );
  },
);
NativeSelect.displayName = 'NativeSelect';

export interface NativeSelectFieldProps extends NativeSelectProps {
  label?: string;
  hint?: string;
}

const NativeSelectField = React.forwardRef<HTMLSelectElement, NativeSelectFieldProps>(
  ({ label, error, hint, id, children, ...props }, ref) => {
    const selectId = id || props.name;

    return (
      <div className="w-full">
        {label && (
          <Label htmlFor={selectId}>
            {label}
            {props.required && <span className="ml-1 text-danger-500">*</span>}
          </Label>
        )}
        <NativeSelect id={selectId} error={error} ref={ref} {...props}>
          {children}
        </NativeSelect>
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
NativeSelectField.displayName = 'NativeSelectField';

export { NativeSelect, NativeSelectField };
