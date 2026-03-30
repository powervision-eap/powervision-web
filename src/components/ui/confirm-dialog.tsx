'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from './dialog';
import { Button } from './button';

export interface ConfirmDialogProps {
  /** Whether the dialog is open. */
  isOpen: boolean;
  /** Called when the dialog is dismissed (cancel, backdrop, or escape). */
  onClose: () => void;
  /** Called when the user confirms. May be async — the dialog shows a loading state. */
  onConfirm: () => void | Promise<void>;
  /** Dialog title — should be Verb + Subject (e.g. "Delete Working Hours?"). */
  title: string;
  /** Descriptive text below the title. Supports JSX for bold/emphasis. */
  description: React.ReactNode;
  /** Label for the confirm button. Defaults to "Confirm". */
  confirmLabel?: string;
  /** Label for the cancel button. Defaults to "Cancel". */
  cancelLabel?: string;
  /** Button variant for the confirm action. Defaults to "danger". */
  variant?: 'danger' | 'primary';
  /** Whether the confirm action is in progress. */
  isLoading?: boolean;
  /** Text shown on the confirm button while loading. Defaults to "Confirming…". */
  loadingText?: string;
}

/**
 * Reusable confirmation dialog for destructive or important actions.
 *
 * Follows the PowerVision UI-kit pattern: Verb + Subject title,
 * specific consequence description, Cancel + colored Confirm button.
 *
 * @example
 * ```tsx
 * <ConfirmDialog
 *   isOpen={showConfirm}
 *   onClose={() => setShowConfirm(false)}
 *   onConfirm={handleDelete}
 *   title="Delete Working Hours?"
 *   description={<>This will remove the <strong>Mon 09:00–17:00</strong> slot.</>}
 *   confirmLabel="Delete"
 *   loadingText="Deleting…"
 * />
 * ```
 */
export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
  loadingText = 'Confirming…',
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isLoading) onClose();
      }}
    >
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={variant}
            onClick={() => void onConfirm()}
            isLoading={isLoading}
            loadingText={loadingText}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
