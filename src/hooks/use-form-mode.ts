'use client';

import { useState } from 'react';

/**
 * Manages the view/edit toggle for detail-page edit forms.
 *
 * Usage:
 *   const { isEditing, handleEdit, handleCancel } = useFormMode();
 *   const { formRef } = useScrollToError();
 *
 *   handleEdit(formRef)    — switches to edit mode, scrolls to top, focuses first input
 *   handleCancel(reset)    — switches to view mode, resets form, clears API error
 */
export function useFormMode(initialEditing = false): {
  isEditing: boolean;
  setIsEditing: (v: boolean) => void;
  handleEdit: (formRef?: React.RefObject<HTMLFormElement>) => void;
  handleCancel: (reset: () => void, setApiError?: (v: string | null) => void) => void;
} {
  const [isEditing, setIsEditing] = useState(initialEditing);

  const handleEdit = (formRef?: React.RefObject<HTMLFormElement>) => {
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Focus the first editable field once the scroll animation settles
    setTimeout(() => {
      const firstInput = formRef?.current?.querySelector<HTMLElement>(
        'input:not([readonly]):not([disabled]), select:not([disabled]), textarea:not([readonly]):not([disabled])',
      );
      firstInput?.focus();
    }, 400);
  };

  const handleCancel = (reset: () => void, setApiError?: (v: string | null) => void) => {
    setIsEditing(false);
    reset();
    setApiError?.(null);
  };

  return { isEditing, setIsEditing, handleEdit, handleCancel };
}
