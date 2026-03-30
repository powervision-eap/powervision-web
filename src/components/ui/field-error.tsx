import { cn } from '@/lib/cn';

/**
 * Standardised inline field error message — single source of truth for the
 * error icon + text pattern used across all form components and pages.
 *
 * **Scope**: For inline field-level validation errors only. Page-level alert
 * banners (auth pages, lockout warnings) use a different visual pattern
 * (coloured background cards with circular icon badges) and are out of scope.
 *
 * **Toast notifications** use their own icon set (see toast.tsx iconVariants)
 * with stroke-based 24×24 icons — not FieldError.
 *
 * Usage:
 *   <FieldError message={errors.email} />
 *   <FieldError message={errors.coverage} className="mt-3" />
 *   <FieldError id="phone-error" message={errors.phone} />
 */
export interface FieldErrorProps {
  message?: string | null;
  className?: string;
  /** Optional id to support aria-describedby linkage on the associated input. */
  id?: string;
}

export function FieldError({ message, className, id }: FieldErrorProps) {
  if (!message) return null;

  return (
    <p id={id} className={cn('mt-2 flex items-center gap-1.5 text-sm text-danger-600', className)}>
      <svg
        className="h-4 w-4 flex-shrink-0"
        fill="currentColor"
        viewBox="0 0 20 20"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
          clipRule="evenodd"
        />
      </svg>
      {message}
    </p>
  );
}
