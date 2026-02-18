'use client';

import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const checkboxVariants = cva(
  'peer shrink-0 cursor-pointer rounded-lg border-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:text-ivory',
  {
    variants: {
      variant: {
        default:
          'border-secondary-300 hover:border-primary-500 focus-visible:ring-primary-500/20 data-[state=checked]:bg-primary-600 data-[state=checked]:border-primary-600 data-[state=checked]:shadow-sm data-[state=checked]:shadow-primary-600/25',
        success:
          'border-secondary-300 hover:border-success-500 focus-visible:ring-success-500/20 data-[state=checked]:bg-success-500 data-[state=checked]:border-success-500 data-[state=checked]:shadow-sm data-[state=checked]:shadow-success-500/25',
        danger:
          'border-secondary-300 hover:border-danger-500 focus-visible:ring-danger-500/20 data-[state=checked]:bg-danger-500 data-[state=checked]:border-danger-500 data-[state=checked]:shadow-sm data-[state=checked]:shadow-danger-500/25',
      },
      size: {
        sm: 'h-4 w-4',
        md: 'h-5 w-5',
        lg: 'h-6 w-6',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
);

export interface CheckboxProps
  extends
    React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
    VariantProps<typeof checkboxVariants> {
  label?: string;
  description?: string;
}

const Checkbox = React.forwardRef<React.ElementRef<typeof CheckboxPrimitive.Root>, CheckboxProps>(
  ({ className, variant, size, label, description, id, ...props }, ref) => {
    // Generate a unique ID if not provided
    const generatedId = React.useId();
    const checkboxId = id || generatedId;

    const checkbox = (
      <CheckboxPrimitive.Root
        ref={ref}
        id={checkboxId}
        className={cn(checkboxVariants({ variant, size }), className)}
        {...props}
      >
        <CheckboxPrimitive.Indicator className="flex items-center justify-center">
          <svg
            className={cn(
              'transition-transform duration-150',
              size === 'sm' ? 'h-2.5 w-2.5' : size === 'lg' ? 'h-3.5 w-3.5' : 'h-3 w-3',
            )}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3.5}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
    );

    if (label) {
      return (
        <label
          htmlFor={checkboxId}
          className="group -mx-2 flex cursor-pointer items-start gap-3 rounded-xl px-2 py-1.5 transition-all duration-200 hover:bg-secondary-50"
        >
          {checkbox}
          <div className="grid gap-1 pt-0.5 leading-none">
            <span className="select-none text-sm font-medium text-secondary-700 transition-colors group-hover:text-secondary-900">
              {label}
            </span>
            {description && (
              <span className="select-none text-sm text-secondary-500">{description}</span>
            )}
          </div>
        </label>
      );
    }

    return checkbox;
  },
);
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

// CheckboxGroup for multiple checkboxes
interface CheckboxGroupProps {
  children: React.ReactNode;
  label?: string;
  className?: string;
}

const CheckboxGroup = ({ children, label, className }: CheckboxGroupProps) => {
  return (
    <div className={cn('space-y-1', className)}>
      {label && <p className="mb-3 text-sm font-medium text-secondary-700">{label}</p>}
      <div className="space-y-1">{children}</div>
    </div>
  );
};
CheckboxGroup.displayName = 'CheckboxGroup';

export { Checkbox, CheckboxGroup };
