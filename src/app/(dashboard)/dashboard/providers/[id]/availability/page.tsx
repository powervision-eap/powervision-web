'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Badge,
  PageHeader,
  NativeSelectField,
} from '@/components/ui';
import { providersService } from '@/lib/services';
import type { ProviderAvailability, Provider } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { workingHoursSchema, type WorkingHoursInput } from '@/lib/validators';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function ProviderAvailabilityPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();

  const [provider, setProvider] = useState<Provider | null>(null);
  const [availabilities, setAvailabilities] = useState<ProviderAvailability[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset: resetForm,
    watch,
    formState: { errors },
  } = useForm<WorkingHoursInput>({
    resolver: zodResolver(workingHoursSchema),
    mode: 'onTouched',
    defaultValues: { isRecurring: true, isBlocked: false },
  });

  const isBlocked = watch('isBlocked');
  const isRecurring = watch('isRecurring');

  const fetchData = async (signal?: AbortSignal) => {
    try {
      setIsLoading(true);
      const [provRes, avRes] = await Promise.all([
        providersService.getById(id, signal),
        providersService.getAvailabilities(id, signal),
      ]);
      setProvider(provRes.data.data);
      setAvailabilities(avRes.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void fetchData(controller.signal);
    return () => controller.abort();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = async (data: WorkingHoursInput) => {
    setIsSubmitting(true);
    try {
      await providersService.createAvailability(id, {
        dayOfWeek: data.dayOfWeek ?? null,
        startTime: data.startTime,
        endTime: data.endTime,
        isRecurring: data.isRecurring ?? true,
        specificDate: data.specificDate || undefined,
        isBlocked: data.isBlocked ?? false,
        reason: data.reason || undefined,
      });
      addToast({ type: 'success', title: 'Slot added', message: 'Availability slot saved.' });
      setShowAddForm(false);
      resetForm();
      void fetchData();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (slotId: string) => {
    setDeletingId(slotId);
    try {
      await providersService.deleteAvailability(slotId);
      setAvailabilities((prev) => prev.filter((s) => s.id !== slotId));
      addToast({ type: 'success', title: 'Slot removed', message: 'Availability slot deleted.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setDeletingId(null);
    }
  };

  const recurring = availabilities.filter((a) => a.isRecurring && !a.isBlocked);
  const blocked = availabilities.filter((a) => !a.isRecurring || a.isBlocked);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-secondary-100" />
        <div className="h-48 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error}</p>
        <Button variant="outline" onClick={() => void fetchData()}>
          Try Again
        </Button>
      </div>
    );
  }

  const providerName = provider ? `${provider.firstName} ${provider.lastName}` : 'Counselor';

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Working Hours"
        description={`Manage availability for ${providerName}`}
        breadcrumbs={[
          { label: 'Counselors', href: '/dashboard/providers' },
          { label: providerName, href: `/dashboard/providers/${id}` },
          { label: 'Availability' },
        ]}
        actions={
          <Button onClick={() => setShowAddForm((v) => !v)}>
            {showAddForm ? 'Cancel' : '+ Add Slot'}
          </Button>
        }
      />

      {/* Add form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>New Availability Slot</CardTitle>
          </CardHeader>
          <CardContent>
            <form ref={formRef} onSubmit={handleSubmit(onSubmit, onValidationError)} noValidate>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm text-secondary-700">
                    <input
                      type="checkbox"
                      {...register('isBlocked')}
                      className="accent-primary-600"
                    />
                    Blocked / Unavailable
                  </label>
                  <label className="flex items-center gap-2 text-sm text-secondary-700">
                    <input
                      type="checkbox"
                      {...register('isRecurring')}
                      defaultChecked
                      className="accent-primary-600"
                    />
                    Recurring (weekly)
                  </label>
                </div>
                <div />
                {isRecurring && !isBlocked && (
                  <NativeSelectField
                    label="Day of Week"
                    error={errors.dayOfWeek?.message}
                    {...register('dayOfWeek')}
                  >
                    <option value="">Select day</option>
                    {DAY_NAMES.map((d, i) => (
                      <option key={i} value={i}>
                        {d}
                      </option>
                    ))}
                  </NativeSelectField>
                )}
                {!isRecurring && (
                  <Input
                    label="Specific Date"
                    type="date"
                    error={errors.specificDate?.message}
                    {...register('specificDate')}
                  />
                )}
                {!isBlocked && (
                  <>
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
                  </>
                )}
                {isBlocked && (
                  <Input
                    label="Reason"
                    placeholder="Holiday, vacation, etc."
                    {...register('reason')}
                  />
                )}
              </div>
              <div className="mt-4 flex justify-end gap-3">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting} loadingText="Saving...">
                  Save Slot
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Weekly Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Schedule ({recurring.length} slots)</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {recurring.length === 0 ? (
            <p className="p-6 text-sm text-secondary-400">No recurring slots set.</p>
          ) : (
            <div className="divide-y divide-secondary-100">
              {recurring.map((slot) => (
                <div key={slot.id} className="flex items-center justify-between p-4">
                  <div>
                    <span className="font-medium text-secondary-900">
                      {slot.dayOfWeek !== null ? DAY_NAMES[slot.dayOfWeek] : '—'}
                    </span>
                    <span className="ml-3 text-sm text-secondary-500">
                      {slot.startTime} – {slot.endTime}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="xs"
                    disabled={deletingId === slot.id}
                    onClick={() => handleDelete(slot.id)}
                  >
                    {deletingId === slot.id ? 'Removing...' : 'Remove'}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Blocked Dates */}
      <Card>
        <CardHeader>
          <CardTitle>Blocked Dates ({blocked.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {blocked.length === 0 ? (
            <p className="p-6 text-sm text-secondary-400">No blocked dates.</p>
          ) : (
            <div className="divide-y divide-secondary-100">
              {blocked.map((slot) => (
                <div key={slot.id} className="flex items-center justify-between p-4">
                  <div>
                    <Badge variant="warning" size="sm">
                      Blocked
                    </Badge>
                    <span className="ml-3 text-sm text-secondary-700">
                      {slot.specificDate
                        ? new Date(slot.specificDate).toLocaleDateString()
                        : slot.dayOfWeek !== null
                          ? DAY_NAMES[slot.dayOfWeek]
                          : '—'}
                    </span>
                    {slot.reason && (
                      <span className="ml-2 text-sm text-secondary-400">— {slot.reason}</span>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="xs"
                    disabled={deletingId === slot.id}
                    onClick={() => handleDelete(slot.id)}
                  >
                    {deletingId === slot.id ? 'Removing...' : 'Remove'}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-start">
        <Button variant="outline" asChild>
          <Link href={`/dashboard/providers/${id}`}>Back to Profile</Link>
        </Button>
      </div>
    </div>
  );
}
