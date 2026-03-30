'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Input,
  NativeSelectField,
  ReferenceSelect,
  Textarea,
} from '@/components/ui';
import { sessionsService, casesService, Case } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import {
  sessionLogFormSchema,
  type SessionLogFormData,
} from '@/lib/validators/session-log-schemas';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

function SessionLogForm() {
  const searchParams = useSearchParams();
  const caseIdParam = searchParams.get('case');
  const router = useRouter();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();
  const { canCreate } = useModulePermissions('scheduler_portal');
  const { user } = useAuthStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [isLoadingCase, setIsLoadingCase] = useState(!!caseIdParam);

  // RHF form
  const {
    register,
    handleSubmit,
    control,
    formState: { errors: formErrors },
  } = useForm<SessionLogFormData>({
    resolver: zodResolver(sessionLogFormSchema),
    mode: 'onTouched',
    defaultValues: {
      sessionDate: '',
      sessionTime: '',
      duration: 60,
      sessionMode: '',
      sessionType: 'individual',
      sessionStatus: 'completed',
      notes: '',
    },
  });

  useEffect(() => {
    let cancelled = false;
    if (caseIdParam) {
      const fetchCase = async () => {
        try {
          setIsLoadingCase(true);
          const response = await casesService.getById(caseIdParam);
          if (!cancelled) setCaseData(response.data.data);
        } catch {
          // Case may not exist
        } finally {
          if (!cancelled) setIsLoadingCase(false);
        }
      };
      void fetchCase();
    }
    return () => {
      cancelled = true;
    };
  }, [caseIdParam]);

  useEffect(() => {
    if (!user) return;
    if (!canCreate) router.replace('/dashboard/providers/sessions/history');
  }, [user, canCreate, router]);

  const caseIdError = !caseIdParam ? 'A case must be selected to log a session.' : undefined;

  const onSubmit = async (data: SessionLogFormData) => {
    if (!caseIdParam) {
      onValidationError();
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const session = await sessionsService.create({
        caseId: caseIdParam,
        type: data.sessionType,
        mode: data.sessionMode as 'face_to_face' | 'video' | 'phone' | 'chat',
        status: data.sessionStatus,
        scheduledDate: data.sessionDate || null,
        scheduledTime: data.sessionTime || null,
        duration: data.duration,
        notes: data.notes || null,
      });

      if (data.sessionStatus === 'completed' && session.data.data.id) {
        try {
          await sessionsService.complete(session.data.data.id, {
            notes: data.notes || undefined,
            duration: data.duration,
          });
        } catch {
          // Complete may fail if already completed
        }
      }

      addToast({
        type: 'success',
        title: 'Session logged',
        message: 'The session has been recorded successfully.',
      });
      router.push('/dashboard/providers/sessions/history');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user || !canCreate) return null;

  if (isLoadingCase) {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-32 animate-pulse rounded-2xl bg-secondary-100" />
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Log Session"
        description="Record session details and notes"
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: 'Sessions', href: '/dashboard/providers/sessions/history' },
          { label: 'Log Session' },
        ]}
      />

      {error && (
        <div className="rounded-xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{error}</p>
        </div>
      )}

      {caseIdError && (
        <div className="rounded-xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-sm text-danger-600">{caseIdError}</p>
        </div>
      )}

      {/* Case Context */}
      <Card className="bg-secondary-50">
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 font-bold text-primary-600">
                {caseData?.caseNumber?.slice(0, 2) ?? 'CA'}
              </div>
              <div>
                <p className="font-medium text-secondary-900">{caseData?.summary ?? 'Case'}</p>
                <p className="text-sm text-secondary-500">
                  {caseData?.caseNumber ?? caseIdParam ?? 'No case selected'}
                </p>
                <p className="text-sm text-secondary-500">
                  {caseData ? `${caseData.categoryCode ?? 'No category'}` : ''}
                </p>
              </div>
            </div>
            <div className="text-right">
              {caseData && (
                <>
                  <Badge variant="info">Session #{(caseData.sessionsUsed ?? 0) + 1}</Badge>
                  <p className="mt-1 text-sm text-secondary-500">
                    {caseData.sessionsUsed} of {caseData.sessionLimit} sessions
                  </p>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <form ref={formRef} noValidate onSubmit={handleSubmit(onSubmit, onValidationError)}>
        {/* Session Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Session Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Session Date"
                type="date"
                required
                {...register('sessionDate')}
                error={formErrors.sessionDate?.message}
              />
              <Input
                label="Session Time"
                type="time"
                required
                {...register('sessionTime')}
                error={formErrors.sessionTime?.message}
              />
              <NativeSelectField label="Duration" {...register('duration')}>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
              </NativeSelectField>
              {/* ReferenceSelect uses onValueChange, not onChange — use Controller */}
              <Controller
                control={control}
                name="sessionMode"
                render={({ field }) => (
                  <ReferenceSelect
                    category="modality"
                    label="Modality"
                    required
                    value={field.value}
                    onValueChange={field.onChange}
                    error={formErrors.sessionMode?.message}
                  />
                )}
              />
              <NativeSelectField label="Session Status" {...register('sessionStatus')}>
                <option value="completed">Completed</option>
                <option value="no_show">No Show</option>
                <option value="cancelled">Cancelled</option>
              </NativeSelectField>
              <NativeSelectField label="Session Category" {...register('sessionType')}>
                <option value="individual">Individual</option>
                <option value="couple">Couple</option>
                <option value="family">Family</option>
                <option value="group">Group</option>
              </NativeSelectField>
            </div>
          </CardContent>
        </Card>

        {/* Clinical Notes */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Clinical Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Textarea
                  label="Presenting Issue / Focus of Session"
                  rows={3}
                  placeholder="What was the primary focus of this session?"
                  disabled
                />
                <p className="mt-1 text-xs text-secondary-400">Available in a future sprint</p>
              </div>
              <Textarea
                label="Session Summary"
                rows={5}
                placeholder="Summarize the session content and client response..."
                {...register('notes')}
              />
              <div>
                <Textarea
                  label="Interventions Used"
                  textareaSize="sm"
                  rows={2}
                  placeholder="List therapeutic interventions or techniques used..."
                  disabled
                />
                <p className="mt-1 text-xs text-secondary-400">Available in a future sprint</p>
              </div>
              <div>
                <Textarea
                  label="Plan / Next Steps"
                  textareaSize="sm"
                  rows={2}
                  placeholder="Treatment plan and goals for next session..."
                  disabled
                />
                <p className="mt-1 text-xs text-secondary-400">Available in a future sprint</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Screening */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Risk Screening</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <NativeSelectField label="Current Risk Level" disabled>
                  <option value="none">No Risk Identified</option>
                  <option value="low">Low Risk</option>
                  <option value="medium">Medium Risk</option>
                  <option value="high">High Risk - Requires Review</option>
                  <option value="imminent">Imminent Risk - Immediate Action Required</option>
                </NativeSelectField>
                <p className="mt-1 text-xs text-secondary-400">Available in a future sprint</p>
              </div>
              <div>
                <NativeSelectField label="Client Progress" disabled>
                  <option value="improving">Improving</option>
                  <option value="stable">Stable</option>
                  <option value="declining">Declining</option>
                  <option value="crisis">In Crisis</option>
                </NativeSelectField>
                <p className="mt-1 text-xs text-secondary-400">Available in a future sprint</p>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-warning-50 p-4">
              <p className="text-sm text-warning-700">
                <strong>Note:</strong> If client presents with high or imminent risk, please
                complete a Critical Case Report after submitting this session log.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/providers/cases">Cancel</Link>
          </Button>
          <Button variant="outline">Save as Draft</Button>
          <Button type="submit" isLoading={isSubmitting} loadingText="Submitting...">
            Submit Session Log
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function SessionLogPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl space-y-6">
          <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
          <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
        </div>
      }
    >
      <SessionLogForm />
    </Suspense>
  );
}
