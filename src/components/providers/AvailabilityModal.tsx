'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Input,
  Label,
  NativeSelectField,
} from '@/components/ui';
import {
  providerAvailabilitySchema,
  type ProviderAvailabilityFormData,
} from '@/lib/validators/provider-schemas';
import type { ProviderAvailability } from '@/lib/services';
import { useFormValidation } from '@/hooks/use-form-validation';

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export interface AvailabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ProviderAvailabilityFormData) => Promise<void>;
  existingSlot?: ProviderAvailability | null;
}

export function AvailabilityModal({
  isOpen,
  onClose,
  onSave,
  existingSlot,
}: AvailabilityModalProps) {
  const { formRef, onValidationError } = useFormValidation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProviderAvailabilityFormData>({
    resolver: zodResolver(providerAvailabilitySchema),
    defaultValues: { dayOfWeek: 1, isRecurring: true, isBlocked: false },
  });

  useEffect(() => {
    if (existingSlot) {
      reset({
        dayOfWeek: existingSlot.dayOfWeek ?? 1,
        startTime: existingSlot.startTime.slice(0, 5),
        endTime: existingSlot.endTime.slice(0, 5),
        isRecurring: existingSlot.isRecurring,
        isBlocked: existingSlot.isBlocked,
        reason: existingSlot.reason ?? undefined,
      });
    } else {
      reset({ dayOfWeek: 1, isRecurring: true, isBlocked: false });
    }
  }, [existingSlot, reset, isOpen]);

  const onSubmit = async (data: ProviderAvailabilityFormData) => {
    await onSave(data);
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>{existingSlot ? 'Edit Working Hours' : 'Add Working Hours'}</DialogTitle>
        </DialogHeader>
        <form
          ref={formRef}
          noValidate
          onSubmit={handleSubmit(onSubmit, onValidationError)}
          className="space-y-4"
        >
          <NativeSelectField
            label="Day of Week"
            required
            error={errors.dayOfWeek?.message}
            {...register('dayOfWeek', { valueAsNumber: true })}
          >
            {DAY_NAMES.map((name, index) => (
              <option key={name} value={index}>
                {name}
              </option>
            ))}
          </NativeSelectField>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startTime">
                Start Time <span className="text-danger-500">*</span>
              </Label>
              <Input
                id="startTime"
                type="time"
                error={errors.startTime?.message}
                {...register('startTime')}
              />
            </div>
            <div>
              <Label htmlFor="endTime">
                End Time <span className="text-danger-500">*</span>
              </Label>
              <Input
                id="endTime"
                type="time"
                error={errors.endTime?.message}
                {...register('endTime')}
              />
            </div>
          </div>

          {/* isRecurring is always true for working hours — hidden field */}
          <input type="hidden" value="true" {...register('isRecurring')} />

          <p className="text-xs text-secondary-400">
            Working hours repeat weekly and auto-populate for the next 2 months.
          </p>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting}>
              {existingSlot ? 'Save Changes' : 'Add Slot'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
