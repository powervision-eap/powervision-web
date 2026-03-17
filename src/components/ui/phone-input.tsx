'use client';

/**
 * PhoneInput — Philippine mobile number input with +63 prefix
 *
 * NTC / ITU-T mobile number rules (PH):
 *  - 10 digits after the country code (+63)
 *  - Always starts with 9  →  +63 9XX XXX XXXX
 *  - Common operators: Globe 917/918/926/927/935/936/945/956
 *                      Smart 918/919/920/921/928/929/939/946/947/948/998
 *                      DITO  895/896/897/898
 *
 * Storage  : E.164 — "+639171234567"
 * Display  : "917 123 4567"  (local, no leading zero, no country code)
 */

import * as React from 'react';
import { cn } from '@/lib/cn';
import { Label } from './input';

// ---------------------------------------------------------------------------
// Pure helpers (exported so they can be reused in formatters / display pages)
// ---------------------------------------------------------------------------

/** Strip everything except digits. */
export function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, '');
}

/**
 * Convert an E.164 PH number → local digit string.
 * "+639171234567" → "9171234567"
 * "09171234567"   → "9171234567"
 */
export function e164ToLocal(value: string): string {
  if (!value) return '';
  const stripped = value.replace(/^\+63/, '');
  return stripped.startsWith('0') ? stripped.slice(1) : stripped;
}

/**
 * Format 10 local digits as a readable PH mobile number.
 * "9171234567" → "917 123 4567"
 */
export function formatMobile(digits: string): string {
  if (!digits) return '';
  const g1 = digits.slice(0, 3); // 9XX
  const g2 = digits.slice(3, 6); // XXX
  const g3 = digits.slice(6, 10); // XXXX
  return [g1, g2, g3].filter(Boolean).join(' ');
}

/** Convert local digits → E.164. "9171234567" → "+639171234567" */
export function toE164(digits: string): string {
  return digits ? `+63${digits}` : '';
}

/** Validate a PH mobile digit string (10 digits, starts with 9). */
function validateMobile(digits: string): string | null {
  if (!digits) return null; // let the `required` attribute handle empty
  if (!digits.startsWith('9')) return 'Philippine mobile numbers must start with 9';
  if (digits.length < 10)
    return `${10 - digits.length} more digit${digits.length === 9 ? '' : 's'} needed`;
  return null;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export interface PhoneInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'value' | 'type'
> {
  /** Controlled value in E.164 format: "+639171234567" or empty string */
  value?: string;
  /** Emits E.164 string on every valid keystroke, empty string when cleared */
  onChange?: (e164: string) => void;
  label?: string;
  /** External error (e.g. from React Hook Form / Zod) — takes priority */
  error?: string;
  hint?: string;
  /** Show live inline validation while the user types (default: false) */
  validateOnChange?: boolean;
}

const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  (
    {
      value = '',
      onChange,
      label,
      error: externalError,
      hint,
      validateOnChange = false,
      id,
      name,
      required,
      disabled,
      className,
      ...rest
    },
    ref,
  ) => {
    const inputId = id ?? name ?? 'phone-input';

    // Internal digit state — never includes +63 or leading 0
    const [digits, setDigits] = React.useState<string>(() => e164ToLocal(value));
    const [internalError, setInternalError] = React.useState<string | null>(null);

    // Keep in sync when the parent drives the value externally
    React.useEffect(() => {
      const incoming = e164ToLocal(value);
      if (incoming !== digits) {
        setDigits(incoming);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      // Strip formatting, keep only digits, cap at 10
      const raw = digitsOnly(e.target.value).slice(0, 10);
      setDigits(raw);
      if (validateOnChange) setInternalError(validateMobile(raw));
      onChange?.(toE164(raw));
    };

    const handleBlur = () => setInternalError(validateMobile(digits));

    const displayedError = externalError ?? internalError ?? undefined;
    const hasError = !!displayedError;

    return (
      <div className="w-full">
        {label && (
          <Label htmlFor={inputId}>
            {label}
            {required && <span className="ml-1 text-danger-500">*</span>}
          </Label>
        )}

        {/* Prefix badge + input — unified visual group */}
        <div className="flex">
          {/* +63 badge */}
          <div
            aria-hidden="true"
            className={cn(
              'flex h-12 shrink-0 select-none items-center gap-1.5 rounded-l-xl border-2 border-r-0 bg-secondary-50 px-3 text-sm font-medium transition-colors duration-200',
              hasError ? 'border-danger-400' : 'border-secondary-200',
              disabled && 'cursor-not-allowed opacity-50',
            )}
          >
            <span role="img" aria-label="Philippine flag" className="text-base leading-none">
              🇵🇭
            </span>
            <span className="text-secondary-600">+63</span>
          </div>

          {/* Number field */}
          <input
            ref={ref}
            id={inputId}
            name={name}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            required={required}
            disabled={disabled}
            aria-invalid={hasError}
            aria-describedby={
              displayedError ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
            }
            value={formatMobile(digits)}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="917 123 4567"
            maxLength={13} // "917 123 4567" = 12 chars + 1 buffer
            className={cn(
              'h-12 w-full flex-1 rounded-r-xl border-2 bg-white px-4 text-sm transition-all duration-200',
              'placeholder:text-secondary-400 focus-visible:outline-none',
              'disabled:cursor-not-allowed disabled:border-secondary-200 disabled:bg-secondary-50 disabled:text-secondary-500',
              hasError
                ? 'border-danger-400 bg-danger-50/50 focus-visible:border-danger-500 focus-visible:ring-4 focus-visible:ring-danger-500/10'
                : 'border-secondary-200 hover:border-secondary-300 focus-visible:border-primary-500 focus-visible:ring-4 focus-visible:ring-primary-500/10',
              className,
            )}
            {...rest}
          />
        </div>

        {/* Error message */}
        {displayedError && (
          <p
            id={`${inputId}-error`}
            className="mt-2 flex items-center gap-1.5 text-sm text-danger-600"
          >
            <svg
              className="h-4 w-4 shrink-0"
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
            {displayedError}
          </p>
        )}

        {/* Hint */}
        {hint && !displayedError && (
          <p id={`${inputId}-hint`} className="mt-2 text-sm text-secondary-500">
            {hint}
          </p>
        )}
      </div>
    );
  },
);
PhoneInput.displayName = 'PhoneInput';

export { PhoneInput };
