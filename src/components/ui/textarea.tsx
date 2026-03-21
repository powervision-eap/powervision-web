'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';
import { Label } from './input';

const textareaVariants = cva(
  'flex min-h-[120px] w-full border-2 bg-white px-4 py-3.5 text-secondary-900 transition-all duration-200 placeholder:text-secondary-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-secondary-50 disabled:text-secondary-500 disabled:border-secondary-200 resize-none overflow-y-auto',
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
      textareaSize: {
        sm: 'text-sm rounded-xl min-h-[80px]',
        md: 'text-sm rounded-xl min-h-[120px]',
        lg: 'text-base rounded-xl min-h-[160px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      textareaSize: 'md',
    },
  },
);

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>, VariantProps<typeof textareaVariants> {
  label?: string;
  error?: string;
  hint?: string;
  charCount?: boolean;
  maxLength?: number;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      label,
      error,
      hint,
      variant,
      textareaSize,
      id,
      charCount,
      maxLength,
      value,
      ...props
    },
    ref,
  ) => {
    const textareaId = id || props.name;
    const computedVariant = error ? 'error' : variant;
    const currentLength = typeof value === 'string' ? value.length : 0;

    React.useEffect(() => {
      if (charCount && !maxLength && process.env.NODE_ENV === 'development') {
        console.warn('<Textarea charCount> requires maxLength to be set');
      }
    }, [charCount, maxLength]);

    return (
      <div className="w-full">
        {label && (
          <Label htmlFor={textareaId}>
            {label}
            {props.required && <span className="ml-1 text-danger-500">*</span>}
          </Label>
        )}
        <textarea
          id={textareaId}
          className={cn(textareaVariants({ variant: computedVariant, textareaSize }), className)}
          aria-invalid={!!error || undefined}
          ref={ref}
          value={value}
          maxLength={maxLength}
          {...props}
        />
        <div className="mt-2 flex items-start justify-between">
          <div className="flex-1">
            {error && (
              <p className="flex items-center gap-1.5 text-sm text-danger-600">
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
            {hint && !error && <p className="text-sm text-secondary-500">{hint}</p>}
          </div>
          {charCount && maxLength && (
            <span
              className={cn(
                'ml-2 text-xs font-medium',
                currentLength >= maxLength ? 'text-danger-500' : 'text-secondary-400',
              )}
            >
              {currentLength}/{maxLength}
            </span>
          )}
        </div>
      </div>
    );
  },
);
Textarea.displayName = 'Textarea';

export { Textarea, textareaVariants };
