import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const badgeVariants = cva(
  'inline-flex items-center font-medium transition-all duration-200',
  {
    variants: {
      variant: {
        default: 'bg-primary-100 text-primary-700 border border-primary-200',
        secondary: 'bg-secondary-100 text-secondary-700 border border-secondary-200',
        success: 'bg-success-50 text-success-700 border border-success-200',
        warning: 'bg-warning-50 text-warning-700 border border-warning-200',
        danger: 'bg-danger-50 text-danger-700 border border-danger-200',
        info: 'bg-info-50 text-info-700 border border-info-200',
        outline: 'border-2 border-secondary-200 text-secondary-700 bg-white',
        gradient: 'bg-gradient-to-r from-primary-500 to-primary-600 text-white border-0',
      },
      size: {
        sm: 'px-2.5 py-1 text-xs rounded-xl',
        md: 'px-3 py-1.5 text-sm rounded-xl',
        lg: 'px-4 py-2 text-sm rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'sm',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

function Badge({ className, variant, size, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {dot && (
        <span className={cn(
          'w-1.5 h-1.5 rounded-full mr-2',
          variant === 'success' && 'bg-success-500',
          variant === 'warning' && 'bg-warning-500',
          variant === 'danger' && 'bg-danger-500',
          variant === 'info' && 'bg-info-500',
          (!variant || variant === 'default') && 'bg-primary-500',
          variant === 'secondary' && 'bg-secondary-500',
        )} />
      )}
      {children}
    </span>
  );
}

// Preset status badges for EAP case management
const statusConfig = {
  new: { variant: 'success' as const, label: 'New' },
  in_progress: { variant: 'info' as const, label: 'In Progress' },
  scheduled: { variant: 'warning' as const, label: 'Scheduled' },
  urgent: { variant: 'danger' as const, label: 'Urgent' },
  closed: { variant: 'secondary' as const, label: 'Closed' },
  pending: { variant: 'warning' as const, label: 'Pending' },
  active: { variant: 'success' as const, label: 'Active' },
  inactive: { variant: 'secondary' as const, label: 'Inactive' },
  cancelled: { variant: 'danger' as const, label: 'Cancelled' },
  completed: { variant: 'success' as const, label: 'Completed' },
} as const;

type StatusType = keyof typeof statusConfig;

function StatusBadge({ status, className }: { status: StatusType; className?: string }) {
  const config = statusConfig[status];
  return (
    <Badge variant={config.variant} dot className={className}>
      {config.label}
    </Badge>
  );
}

// Priority badge
const priorityConfig = {
  low: { variant: 'secondary' as const, label: 'Low' },
  medium: { variant: 'info' as const, label: 'Medium' },
  high: { variant: 'warning' as const, label: 'High' },
  critical: { variant: 'danger' as const, label: 'Critical' },
} as const;

type PriorityType = keyof typeof priorityConfig;

function PriorityBadge({ priority, className }: { priority: PriorityType; className?: string }) {
  const config = priorityConfig[priority];
  return (
    <Badge variant={config.variant} dot className={className}>
      {config.label}
    </Badge>
  );
}

export { Badge, StatusBadge, PriorityBadge, badgeVariants };
