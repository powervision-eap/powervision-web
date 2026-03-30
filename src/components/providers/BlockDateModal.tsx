'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  Input,
  Textarea,
} from '@/components/ui';
import { useFormValidation } from '@/hooks/use-form-validation';

const blockDateSchema = z
  .object({
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().optional(),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    reason: z.string().max(200, 'Reason must be under 200 characters').optional(),
    isAllDay: z.boolean(),
  })
  .refine(
    (data) => {
      if (data.endDate && data.startDate > data.endDate) return false;
      return true;
    },
    { message: 'End date must be after start date', path: ['endDate'] },
  )
  .refine(
    (data) => {
      if (!data.isAllDay && !data.startTime) return false;
      return true;
    },
    { message: 'Start time is required for time-based blocks', path: ['startTime'] },
  )
  .refine(
    (data) => {
      if (!data.isAllDay && !data.endTime) return false;
      return true;
    },
    { message: 'End time is required for time-based blocks', path: ['endTime'] },
  )
  .refine(
    (data) => {
      if (!data.isAllDay && data.startTime && data.endTime && data.startTime >= data.endTime)
        return false;
      return true;
    },
    { message: 'End time must be after start time', path: ['endTime'] },
  );

export type BlockDateFormData = z.infer<typeof blockDateSchema>;

export interface BlockDateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: BlockDateFormData) => Promise<void>;
}

export function BlockDateModal({ isOpen, onClose, onSave }: BlockDateModalProps) {
  const { formRef, onValidationError } = useFormValidation();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BlockDateFormData>({
    resolver: zodResolver(blockDateSchema),
    defaultValues: { isAllDay: true },
  });

  const isAllDay = watch('isAllDay');

  const onSubmit = async (data: BlockDateFormData) => {
    await onSave(data);
    reset({ isAllDay: true });
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
          reset({ isAllDay: true });
        }
      }}
    >
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Block Date</DialogTitle>
          <DialogDescription>
            Block a date or date range. Blocked dates override recurring working hours.
          </DialogDescription>
        </DialogHeader>
        <form
          ref={formRef}
          noValidate
          onSubmit={handleSubmit(onSubmit, onValidationError)}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="date"
              required
              error={errors.startDate?.message}
              {...register('startDate')}
            />
            <Input
              label="End Date (optional)"
              type="date"
              error={errors.endDate?.message}
              {...register('endDate')}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="isAllDay"
              type="checkbox"
              className="h-4 w-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
              {...register('isAllDay')}
            />
            <label htmlFor="isAllDay" className="cursor-pointer text-sm text-secondary-700">
              Block entire day
            </label>
          </div>

          {!isAllDay && (
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Start Time"
                type="time"
                required
                error={errors.startTime?.message}
                {...register('startTime')}
              />
              <Input
                label="End Time"
                type="time"
                required
                error={errors.endTime?.message}
                {...register('endTime')}
              />
            </div>
          )}

          {!isAllDay && (
            <p className="text-xs text-secondary-400">
              Only the specified time range will be blocked. Working hours outside this range remain
              available.
            </p>
          )}

          <Textarea
            label="Reason (optional)"
            placeholder="Holiday, training, personal day..."
            rows={2}
            error={errors.reason?.message}
            {...register('reason')}
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" isLoading={isSubmitting}>
              Block Date
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
