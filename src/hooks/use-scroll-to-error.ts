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
      const firstError = formRef.current?.querySelector<HTMLElement>(
        '[aria-invalid="true"], .text-danger-600',
      );
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Focus the actual input inside the field wrapper
        const input = firstError
          .closest('.w-full')
          ?.querySelector<HTMLElement>(
            'input:not([readonly]), select:not([disabled]), textarea:not([readonly])',
          );
        input?.focus();
      }
    }, 50);
  };

  return { formRef, scrollToFirstError };
}
