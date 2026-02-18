'use client';

import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const switchVariants = cva(
  'peer inline-flex shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'data-[state=checked]:bg-primary-600 data-[state=checked]:shadow-sm data-[state=checked]:shadow-primary-600/25 data-[state=unchecked]:bg-secondary-200 focus-visible:ring-primary-500/20',
        success:
          'data-[state=checked]:bg-success-500 data-[state=checked]:shadow-sm data-[state=checked]:shadow-success-500/25 data-[state=unchecked]:bg-secondary-200 focus-visible:ring-success-500/20',
        danger:
          'data-[state=checked]:bg-danger-500 data-[state=checked]:shadow-sm data-[state=checked]:shadow-danger-500/25 data-[state=unchecked]:bg-secondary-200 focus-visible:ring-danger-500/20',
      },
      size: {
        sm: 'h-5 w-9',
        md: 'h-6 w-11',
        lg: 'h-7 w-14',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
);

const switchThumbVariants = cva(
  'pointer-events-none block rounded-full bg-ivory shadow-lg ring-0 transition-transform duration-200',
  {
    variants: {
      size: {
        sm: 'h-4 w-4 data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0',
        md: 'h-5 w-5 data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0',
        lg: 'h-6 w-6 data-[state=checked]:translate-x-7 data-[state=unchecked]:translate-x-0',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

export interface SwitchProps
  extends
    React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>,
    VariantProps<typeof switchVariants> {
  label?: string;
  description?: string;
}

const Switch = React.forwardRef<React.ElementRef<typeof SwitchPrimitive.Root>, SwitchProps>(
  ({ className, variant, size, label, description, ...props }, ref) => {
    const switchEl = (
      <SwitchPrimitive.Root
        className={cn(switchVariants({ variant, size }), className)}
        {...props}
        ref={ref}
      >
        <SwitchPrimitive.Thumb className={cn(switchThumbVariants({ size }))} />
      </SwitchPrimitive.Root>
    );

    if (label) {
      return (
        <div className="group flex items-center justify-between gap-4">
          <div className="grid gap-1">
            <label
              htmlFor={props.id}
              className="cursor-pointer text-sm font-medium text-secondary-700 transition-colors group-hover:text-secondary-900"
            >
              {label}
            </label>
            {description && <p className="text-sm text-secondary-500">{description}</p>}
          </div>
          {switchEl}
        </div>
      );
    }

    return switchEl;
  },
);
Switch.displayName = SwitchPrimitive.Root.displayName;

export { Switch };
