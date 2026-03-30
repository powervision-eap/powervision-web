'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  PageHeader,
  Input,
  Textarea,
  NativeSelectField,
} from '@/components/ui';
import { hotlineService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { callLogSchema, type CallLogInput } from '@/lib/validators';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

export default function CallLogPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);
  const router = useRouter();
  // TC-7.2: Route guard — hotline_portal:create required to log calls
  const { canCreate } = useModulePermissions('hotline_portal');
  const { user } = useAuthStore();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CallLogInput>({
    resolver: zodResolver(callLogSchema),
    mode: 'onTouched',
    defaultValues: {
      callType: 'inquiry',
      riskLevel: 'none',
      reason: '',
    },
  });

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  useEffect(() => {
    if (!user) return;
    if (!canCreate) router.replace('/dashboard/hotline');
  }, [user, canCreate, router]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const onSubmit = async (data: CallLogInput) => {
    setIsSubmitting(true);
    setIsTimerRunning(false);
    setApiError(null);

    try {
      await hotlineService.create({
        callerName: data.callerName,
        callerPhone: data.callerPhone,
        callType: data.callType ?? 'inquiry',
        riskLevel: data.riskLevel ?? 'none',
        summary: data.summary ?? data.reason,
        notes: data.notes || undefined,
        callDuration,
      });
      addToast({
        type: 'success',
        title: 'Call logged',
        message: 'The call has been logged successfully.',
      });
      router.push('/dashboard/hotline');
    } catch (err) {
      setApiError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  if (!user || !canCreate) return null;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Log Call"
        description="Record details of the current hotline call"
        breadcrumbs={[{ label: 'Hotline', href: '/dashboard/hotline' }, { label: 'Log Call' }]}
      />

      {/* Call Timer */}
      <Card className="border-primary-200 bg-primary-50">
        <CardContent className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100">
              <svg
                className="h-6 w-6 text-primary-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm text-primary-600">Call Duration</p>
              <p className="font-mono text-3xl font-bold text-primary-700">
                {formatDuration(callDuration)}
              </p>
            </div>
          </div>
          <Button
            variant={isTimerRunning ? 'danger' : 'outline'}
            onClick={() => setIsTimerRunning(!isTimerRunning)}
          >
            {isTimerRunning ? 'End Call' : 'Resume Timer'}
          </Button>
        </CardContent>
      </Card>

      {apiError && (
        <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-700">{apiError}</p>
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit(onSubmit, onValidationError)} noValidate>
        {/* Caller Info */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Caller Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Caller Name"
                placeholder="Caller's name"
                required
                error={errors.callerName?.message}
                {...register('callerName')}
              />
              <Input
                label="Phone"
                type="tel"
                placeholder="(555) 123-4567"
                required
                error={errors.callerPhone?.message}
                {...register('callerPhone')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Call Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Call Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <NativeSelectField
                label="Call Type"
                required
                error={errors.callType?.message}
                {...register('callType')}
              >
                <option value="inquiry">Inquiry</option>
                <option value="crisis">Crisis</option>
                <option value="follow_up">Follow-up</option>
                <option value="referral">Referral</option>
                <option value="complaint">Complaint</option>
              </NativeSelectField>
              <NativeSelectField
                label="Risk Level"
                error={errors.riskLevel?.message}
                {...register('riskLevel')}
              >
                <option value="none">No Risk Identified</option>
                <option value="low">Low Risk</option>
                <option value="medium">Medium Risk</option>
                <option value="high">High Risk</option>
                <option value="critical">Critical Risk</option>
              </NativeSelectField>
            </div>
            <div className="mt-4">
              <Input
                label="Summary / Reason"
                placeholder="Brief summary of the call"
                required
                error={errors.reason?.message}
                {...register('reason')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Call Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              rows={5}
              placeholder="Enter detailed notes about the call..."
              hint="Include presenting issue, caller's emotional state, actions taken, and any follow-up required."
              error={errors.notes?.message}
              {...register('notes')}
            />
          </CardContent>
        </Card>

        {/* Follow-up */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Follow-up Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Create new case
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Schedule session
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Flag for follow-up call
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Send resources via email
                </span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/hotline">Cancel</Link>
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText="Saving...">
            Save Call Log
          </Button>
        </div>
      </form>
    </div>
  );
}
