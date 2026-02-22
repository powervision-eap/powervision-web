'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';
import { SimpleTooltip } from './tooltip';

const navLinkVariants = cva(
  'inline-flex items-center gap-3 font-medium cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-500/20',
  {
    variants: {
      variant: {
        // Sidebar navigation
        sidebar:
          'group w-full px-4 py-3 sm:py-2.5 rounded-xl text-sm border-2 border-transparent text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900 hover:border-secondary-200 hover:shadow-sm data-[active=true]:bg-primary-50 data-[active=true]:text-primary-700 data-[active=true]:font-semibold data-[active=true]:border-primary-100 data-[active=true]:shadow-sm data-[active=true]:shadow-primary-500/10',
        // Top navigation
        topnav:
          'px-3 py-2 text-sm text-secondary-500 hover:text-secondary-900 data-[active=true]:text-primary-600 data-[active=true]:font-semibold',
        // Tab-style navigation
        tab: 'px-4 py-2.5 text-sm border-b-2 border-transparent text-secondary-500 hover:text-secondary-900 data-[active=true]:border-primary-600 data-[active=true]:text-primary-600 data-[active=true]:font-semibold',
        // Pill-style navigation
        pill: 'px-5 py-2.5 text-sm rounded-xl text-secondary-500 hover:bg-secondary-100 hover:text-secondary-700 data-[active=true]:bg-primary-600 data-[active=true]:text-ivory data-[active=true]:shadow-sm data-[active=true]:shadow-primary-600/25',
        // Mobile bottom navigation
        mobile:
          'flex-col items-center gap-1 px-3 py-2 text-xs text-secondary-500 data-[active=true]:text-primary-600 data-[active=true]:font-semibold',
        // Breadcrumb link
        breadcrumb:
          'text-sm text-secondary-500 hover:text-secondary-900 data-[active=true]:text-secondary-900 data-[active=true]:font-semibold',
      },
      size: {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
      },
    },
    defaultVariants: {
      variant: 'sidebar',
      size: 'md',
    },
  },
);

export interface NavLinkProps
  extends
    Omit<React.ComponentProps<typeof Link>, 'className'>,
    VariantProps<typeof navLinkVariants> {
  className?: string;
  icon?: React.ReactNode;
  activeOnExact?: boolean;
  disabled?: boolean;
  sprintLabel?: string;
}

function NavLink({
  className,
  variant,
  size,
  href,
  icon,
  children,
  activeOnExact = false,
  disabled = false,
  sprintLabel,
  ...props
}: NavLinkProps) {
  const pathname = usePathname();
  const hrefString = typeof href === 'string' ? href : href.pathname || '';

  const isActive = activeOnExact
    ? pathname === hrefString
    : pathname === hrefString || pathname.startsWith(hrefString + '/');

  const content = (
    <>
      {icon && (
        <span
          className={cn(
            'h-5 w-5 flex-shrink-0 transition-colors duration-200',
            disabled
              ? 'text-secondary-300'
              : isActive
                ? 'text-primary-600'
                : 'text-secondary-400 group-hover:text-primary-600',
          )}
        >
          {icon}
        </span>
      )}
      <span>{children}</span>
    </>
  );

  // Disabled state: render as non-clickable div with tooltip
  if (disabled && sprintLabel) {
    return (
      <SimpleTooltip content={sprintLabel} side="right">
        <div
          className={cn(
            navLinkVariants({ variant, size }),
            'pointer-events-none cursor-not-allowed opacity-50',
            className,
          )}
          data-active={false}
        >
          {content}
        </div>
      </SimpleTooltip>
    );
  }

  // Enabled state: render as link
  return (
    <Link
      href={href}
      className={cn(navLinkVariants({ variant, size }), className)}
      data-active={isActive}
      {...props}
    >
      {content}
    </Link>
  );
}

// Navigation group for sidebar sections
interface NavGroupProps {
  label?: string;
  children: React.ReactNode;
  className?: string;
}

function NavGroup({ label, children, className }: NavGroupProps) {
  return (
    <div className={cn('space-y-1', className)}>
      {label && (
        <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-secondary-400">
          {label}
        </h3>
      )}
      {children}
    </div>
  );
}

// Breadcrumbs component
interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  separator?: React.ReactNode;
}

function Breadcrumbs({ items, className, separator }: BreadcrumbsProps) {
  const defaultSeparator = (
    <svg
      className="h-4 w-4 text-secondary-300"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  );

  return (
    <nav className={cn('flex items-center gap-2', className)} aria-label="Breadcrumb">
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <span className="text-secondary-300" aria-hidden="true">
              {separator || defaultSeparator}
            </span>
          )}
          {item.href && index < items.length - 1 ? (
            <NavLink href={item.href} variant="breadcrumb">
              {item.label}
            </NavLink>
          ) : (
            <span className="text-sm font-semibold text-secondary-900">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

// Mobile bottom navigation bar
interface MobileNavProps {
  children: React.ReactNode;
  className?: string;
}

function MobileNav({ children, className }: MobileNavProps) {
  return (
    <nav
      className={cn(
        'pb-safe fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t-2 border-secondary-100 bg-ivory/95 shadow-lg shadow-secondary-900/5 backdrop-blur-sm lg:hidden',
        className,
      )}
    >
      {children}
    </nav>
  );
}

export { NavLink, NavGroup, Breadcrumbs, MobileNav, navLinkVariants };
