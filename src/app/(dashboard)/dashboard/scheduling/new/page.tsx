'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Textarea,
  PageHeader,
  NativeSelectField,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { sessionsService, casesService, Case, providersService, Provider } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { sessionSchema, type SessionInput } from '@/lib/validators';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

const timeSlots = [
  '9:00 AM',
  '9:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '1:00 PM',
  '1:30 PM',
  '2:00 PM',
  '2:30 PM',
  '3:00 PM',
  '3:30 PM',
  '4:00 PM',
  '4:30 PM',
  '5:00 PM',
  '5:30 PM',
  '6:00 PM',
  '6:30 PM',
  '7:00 PM',
  '7:30 PM',
];

export default function NewAppointmentPage() {
  const searchParams = useSearchParams();
  const providerParam = searchParams.get('provider');
  const router = useRouter();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();
  const { canCreate } = useModulePermissions('scheduler_portal');
  const { user } = useAuthStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SessionInput>({
    resolver: zodResolver(sessionSchema),
    mode: 'onTouched',
    defaultValues: {
      providerId: providerParam ?? '',
      mode: 'video',
      type: 'individual',
      duration: 60,
      scheduledAt: '',
    },
  });

  const selectedCaseId = watch('caseId', '');

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [providersRes, casesRes] = await Promise.all([
          providersService.getActive({ page: 1, limit: 50 }),
          casesService.list({ page: 1, limit: 50 }),
        ]);
        if (!cancelled) {
          setProviders(providersRes.data.data);
          setCases(casesRes.data.data);
        }
      } catch (err) {
        if (!cancelled) {
          setApiError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    if (!canCreate) router.replace('/dashboard/scheduling');
  }, [user, canCreate, router]);

  const selectedCase = cases.find((c) => c.id === selectedCaseId);

  const onSubmit = async (data: SessionInput) => {
    if (!data.caseId) {
      addToast({ type: 'error', title: 'Missing case', message: 'Please select a case.' });
      return;
    }

    setIsSubmitting(true);
    setApiError(null);

    try {
      const sessionData: Partial<Parameters<typeof sessionsService.create>[0]> = {
        caseId: data.caseId,
        providerId: data.providerId || null,
        type: data.type as 'individual' | 'couple' | 'family' | 'group',
        mode: data.mode as 'face_to_face' | 'video' | 'phone' | 'chat',
        status: 'scheduled',
        scheduledDate: data.scheduledAt || null,
        scheduledTime: selectedTime || null,
        duration: data.duration ?? 60,
        notes: data.notes || null,
      };

      await sessionsService.create(sessionData as Parameters<typeof sessionsService.create>[0]);

      addToast({
        type: 'success',
        title: 'Appointment scheduled',
        message: 'The session has been scheduled successfully.',
      });
      router.push('/dashboard/scheduling');
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user || !canCreate) return null;

  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-48 animate-pulse rounded-2xl bg-secondary-100" />
        <div className="h-48 animate-pulse rounded-2xl bg-secondary-100" />
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Schedule Appointment"
        description="Book a new session for a case"
        breadcrumbs={[
          { label: 'Scheduling', href: '/dashboard/scheduling' },
          { label: 'New Appointment' },
        ]}
      />

      {apiError && (
        <div className="mb-6 rounded-xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{apiError}</p>
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit(onSubmit, onValidationError)} noValidate>
        {/* Case Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Case Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <NativeSelectField
                  label="Select Case"
                  required
                  error={errors.caseId?.message}
                  {...register('caseId')}
                >
                  <option value="">Select an active case</option>
                  {cases
                    .filter((c) => c.status === 'open' || c.status === 'in_progress')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.caseNumber} - {c.summary} ({c.status})
                      </option>
                    ))}
                </NativeSelectField>
              </div>
            </div>
            {selectedCase && (
              <div className="mt-4 rounded-xl bg-secondary-50 p-4">
                <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                  <div>
                    <p className="text-secondary-500">Case Number</p>
                    <p className="font-medium text-secondary-900">{selectedCase.caseNumber}</p>
                  </div>
                  <div>
                    <p className="text-secondary-500">Priority</p>
                    <p className="font-medium text-secondary-900">{selectedCase.priority}</p>
                  </div>
                  <div>
                    <p className="text-secondary-500">Category</p>
                    <p className="font-medium text-secondary-900">
                      {selectedCase.categoryCode ?? 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-secondary-500">Sessions Used</p>
                    <p className="font-medium text-secondary-900">
                      {selectedCase.sessionsUsed} of {selectedCase.sessionLimit}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Provider Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Provider</CardTitle>
          </CardHeader>
          <CardContent>
            <NativeSelectField
              label="Select Provider"
              required
              hint="Showing active providers"
              error={errors.providerId?.message}
              {...register('providerId')}
            >
              <option value="">Choose a provider</option>
              {providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.firstName} {p.lastName} — {(p.specializations ?? []).join(', ') || 'General'}
                </option>
              ))}
            </NativeSelectField>
          </CardContent>
        </Card>

        {/* Date & Time */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Date &amp; Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Date"
                type="date"
                required
                error={errors.scheduledAt?.message}
                {...register('scheduledAt')}
              />
              <NativeSelectField
                label="Duration"
                required
                error={errors.duration?.message}
                {...register('duration')}
              >
                <option value="">Select duration</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes (Standard)</option>
                <option value="90">90 minutes</option>
              </NativeSelectField>
            </div>
            <div>
              <label className="mb-3 block text-sm font-medium text-secondary-700">
                Available Time Slots
              </label>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => {
                      setSelectedTime(time);
                      setValue('scheduledTime', time);
                    }}
                    className={cn(
                      'rounded-xl border-2 px-3 py-2 text-sm transition-all duration-200',
                      selectedTime === time
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-secondary-200 text-secondary-700 hover:border-secondary-300',
                    )}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Session Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Session Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <NativeSelectField
                label="Session Mode"
                error={errors.mode?.message}
                {...register('mode')}
              >
                <option value="">Select session mode</option>
                <option value="video">Video Call</option>
                <option value="phone">Phone Call</option>
                <option value="face_to_face">In-Person</option>
                <option value="chat">Chat</option>
              </NativeSelectField>
              <NativeSelectField
                label="Session Type"
                error={errors.type?.message}
                {...register('type')}
              >
                <option value="">Select type</option>
                <option value="individual">Individual</option>
                <option value="couple">Couple</option>
                <option value="family">Family</option>
                <option value="group">Group</option>
              </NativeSelectField>
            </div>
            <div className="mt-4">
              <Textarea
                label="Session Notes / Preparation"
                rows={3}
                placeholder="Any notes for the session..."
                error={errors.notes?.message}
                {...register('notes')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Send confirmation email to employee
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Send notification to provider
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Add to my calendar
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Send reminder 24 hours before
                </span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/scheduling">Cancel</Link>
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText="Scheduling...">
            Schedule Appointment
          </Button>
        </div>
      </form>
    </div>
  );
}
