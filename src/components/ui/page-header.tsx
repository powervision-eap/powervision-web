import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';
import { Breadcrumbs } from './nav-link';

const pageHeaderVariants = cva('', {
  variants: {
    spacing: {
      none: '',
      sm: 'mb-4',
      md: 'mb-6',
      lg: 'mb-8',
    },
  },
  defaultVariants: {
    spacing: 'md',
  },
});

export interface PageHeaderProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof pageHeaderVariants> {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  badge?: React.ReactNode;
}

function PageHeader({
  className,
  spacing,
  title,
  description,
  actions,
  breadcrumbs,
  badge,
  ...props
}: PageHeaderProps) {
  return (
    <div className={cn(pageHeaderVariants({ spacing }), className)} {...props}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumbs items={breadcrumbs} className="mb-4" />
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            {/* Brand Kit p.10: H1 = Philosopher Bold, Green #12722E on light backgrounds */}
            <h1 className="font-display text-2xl font-bold tracking-tight text-primary-600 sm:text-3xl">
              {title}
            </h1>
            {badge}
          </div>
          {description && <p className="text-sm text-secondary-500">{description}</p>}
        </div>
        {actions && <div className="flex flex-shrink-0 items-center gap-3">{actions}</div>}
      </div>
    </div>
  );
}

// Page section with title
interface PageSectionProps extends React.HTMLAttributes<HTMLElement> {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
}

function PageSection({
  className,
  title,
  description,
  actions,
  children,
  ...props
}: PageSectionProps) {
  return (
    <section className={cn('space-y-4', className)} {...props}>
      {(title || actions) && (
        <div className="flex items-center justify-between">
          <div>
            {/* Brand Kit p.10: H2 = Philosopher Bold, Green #12722E on light backgrounds */}
            {title && <h2 className="font-display text-lg font-bold text-primary-600">{title}</h2>}
            {description && <p className="mt-1 text-sm text-secondary-500">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-3">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

// Empty state for pages
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-secondary-200 bg-secondary-50/30 px-6 py-16 text-center',
        className,
      )}
    >
      {icon && (
        <div className="mb-4 rounded-2xl bg-secondary-100 p-4 text-secondary-400">{icon}</div>
      )}
      {/* Brand Kit p.10: H3 = Philosopher Regular, Green #12722E on light backgrounds */}
      <h3 className="font-display text-lg font-normal text-primary-600">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-secondary-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

// Stats card for dashboards
interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon?: React.ReactNode;
  className?: string;
}

function StatCard({
  label,
  value,
  change,
  changeType = 'neutral',
  icon,
  className,
}: StatCardProps) {
  const changeColors = {
    positive: 'text-success-600',
    negative: 'text-danger-600',
    neutral: 'text-secondary-500',
  };

  return (
    <div
      className={cn(
        'rounded-2xl border-2 border-secondary-100 bg-ivory p-6 transition-all duration-200 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/10',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-secondary-500">{label}</p>
        {icon && <div className="rounded-xl bg-secondary-100 p-2 text-secondary-500">{icon}</div>}
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <p className="text-3xl font-bold text-secondary-900">{value}</p>
        {change && (
          <span className={cn('text-sm font-semibold', changeColors[changeType])}>{change}</span>
        )}
      </div>
    </div>
  );
}

export { PageHeader, PageSection, EmptyState, StatCard, pageHeaderVariants };
export type { EmptyStateProps, StatCardProps };
