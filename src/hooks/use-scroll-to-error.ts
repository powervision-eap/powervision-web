'use client';

import { useRef } from 'react';

/**
 * Provides a formRef and a scrollToFirstError callback.
 *
 * Wire the ref to your <form> element and pass scrollToFirstError as the
 * second argument to handleSubmit so it fires only on validation failure:
 *
 *   const { formRef, scrollToFirstError } = useScrollToError();
 *   <form ref={formRef} onSubmit={handleSubmit(onSubmit, scrollToFirstError)} noValidate>
 */
export function useScrollToError(): {
  formRef: React.RefObject<HTMLFormElement>;
  scrollToFirstError: () => void;
} {
  const formRef = useRef<HTMLFormElement>(null!) as React.RefObject<HTMLFormElement>;

  const scrollToFirstError = () => {
    // Small delay so React Hook Form has updated the DOM error attributes
    setTimeout(() => {
      // 1. First try: explicit error indicators (RHF aria-invalid or rendered error messages)
      let firstError = formRef.current?.querySelector<HTMLElement>(
        '[aria-invalid="true"], .text-danger-600',
      );

      // 2. Fallback: native HTML validity — catches required fields in manual forms
      //    that don't render explicit error props (e.g. POC, contracts, providers).
      if (!firstError) {
        const invalidInputs = formRef.current?.querySelectorAll<HTMLElement>(
          'input:invalid, select:invalid, textarea:invalid',
        );
        firstError = invalidInputs?.[0] ?? null;
      }

      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Focus the actual input — if firstError IS the input (fallback path),
        // focus it directly; otherwise find the nearest input in the field wrapper.
        const focusTarget = firstError.matches('input, select, textarea')
          ? firstError
          : firstError
              .closest('.w-full')
              ?.querySelector<HTMLElement>(
                'input:not([readonly]), select:not([disabled]), textarea:not([readonly])',
              );
        focusTarget?.focus();
      }
    }, 50);
  };

  return { formRef, scrollToFirstError };
}
