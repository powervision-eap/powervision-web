'use client';

import * as React from 'react';
import NextLink from 'next/link';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

// ===========================================
// TEXT LINK - Inline text links
// ===========================================

/**
 * TextLink - Inline text navigation links
 *
 * @description Use for inline navigation links within text content.
 *
 * Variants:
 * - primary: Standard link (default)
 * - secondary: Subtle link
 * - muted: De-emphasized link
 * - arrow: "View all →" style with animated arrow
 *
 * @example
 * <TextLink href="/forgot-password">Forgot password?</TextLink>
 * <TextLink href="/cases" variant="arrow">View all</TextLink>
 * <TextLink href="/cases" variant="arrow" direction="left">Previous</TextLink>
 */
const textLinkVariants = cva(
  'inline-flex items-center gap-1 font-medium cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-500/20 rounded',
  {
    variants: {
      variant: {
        primary: 'text-primary-600 hover:text-primary-700 hover:underline underline-offset-2',
        secondary: 'text-secondary-600 hover:text-secondary-900',
        muted: 'text-secondary-500 hover:text-secondary-700',
        arrow: 'group gap-1.5 font-semibold text-primary-600 hover:text-primary-700',
      },
      size: {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface TextLinkProps
  extends
    Omit<React.ComponentProps<typeof NextLink>, 'className'>,
    VariantProps<typeof textLinkVariants> {
  className?: string;
  direction?: 'right' | 'left';
}

function TextLink({
  className,
  variant,
  size,
  direction = 'right',
  children,
  ...props
}: TextLinkProps) {
  const isArrow = variant === 'arrow';
  const arrow = direction === 'right' ? '→' : '←';
  const translateClass =
    direction === 'right' ? 'group-hover:translate-x-1' : 'group-hover:-translate-x-1';

  return (
    <NextLink className={cn(textLinkVariants({ variant, size }), className)} {...props}>
      {isArrow && direction === 'left' && (
        <span className={cn('transition-transform duration-200', translateClass)}>{arrow}</span>
      )}
      {children}
      {isArrow && direction === 'right' && (
        <span className={cn('transition-transform duration-200', translateClass)}>{arrow}</span>
      )}
    </NextLink>
  );
}

// ===========================================
// CARD LINK - Clickable card containers
// ===========================================

/**
 * CardLink - Clickable card with hover effects
 *
 * @description Use for interactive cards like stat cards, quick actions.
 * Provides consistent hover state with border and shadow changes.
 *
 * @example
 * <CardLink href="/dashboard/cases">
 *   <StatContent />
 * </CardLink>
 */
const cardLinkVariants = cva(
  'group block bg-ivory rounded-2xl border-2 cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-500/20',
  {
    variants: {
      variant: {
        default:
          'border-secondary-100 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/10',
        outline:
          'border-secondary-200 hover:border-primary-300 hover:shadow-md hover:shadow-primary-500/5',
      },
      padding: {
        none: '',
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      padding: 'md',
    },
  },
);

export interface CardLinkProps
  extends
    Omit<React.ComponentProps<typeof NextLink>, 'className'>,
    VariantProps<typeof cardLinkVariants> {
  className?: string;
}

function CardLink({ className, variant, padding, children, ...props }: CardLinkProps) {
  return (
    <NextLink className={cn(cardLinkVariants({ variant, padding }), className)} {...props}>
      {children}
    </NextLink>
  );
}

export { TextLink, CardLink, textLinkVariants, cardLinkVariants };
