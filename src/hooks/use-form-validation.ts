'use client';

import { useScrollToError } from './use-scroll-to-error';
import { useToast } from '@/stores/ui-store';

/**
 * Composite hook that combines scroll-to-error + standardised validation error
 * toast for consistent form UX across all PowerVision forms.
 *
 * For RHF forms: pass `onValidationError` as the second arg to `handleSubmit()`.
 *   const { formRef, onValidationError } = useFormValidation();
 *   <form ref={formRef} onSubmit={handleSubmit(onSubmit, onValidationError)} noValidate>
 *
 * For manual forms: call `onValidationError()` in your validation-failure branch,
 * or use `scrollToFirstError` separately when you need a custom toast message.
 */
export function useFormValidation() {
  const { error: showErrorToast } = useToast();
  const { formRef, scrollToFirstError } = useScrollToError();

  const onValidationError = () => {
    showErrorToast(
      'Missing required fields',
      'Please fill in all required fields marked with an asterisk.',
    );
    scrollToFirstError();
  };

  return { formRef, scrollToFirstError, onValidationError };
}
