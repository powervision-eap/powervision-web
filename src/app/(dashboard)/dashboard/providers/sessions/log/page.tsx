'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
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

export default function SessionLogPage() {
  const searchParams = useSearchParams();
  const caseIdParam = searchParams.get('case');
  const router = useRouter();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [isLoadingCase, setIsLoadingCase] = useState(!!caseIdParam);

  // Form state
  const [sessionDate, setSessionDate] = useState('');
  const [sessionTime, setSessionTime] = useState('');
  const [duration, setDuration] = useState('60');
  const [sessionMode, setSessionMode] = useState<string>('');
  const [sessionType, setSessionType] = useState<'individual' | 'couple' | 'family' | 'group'>(
    'individual',
  );
  const [sessionStatus, setSessionStatus] = useState<'completed' | 'no_show' | 'cancelled'>(
    'completed',
  );
  const [notes, setNotes] = useState('');

  useEffect(() => {
    let cancelled = false;
    if (caseIdParam) {
      const fetchCase = async () => {
        try {
          setIsLoadingCase(true);
          const response = await casesService.getById(caseIdParam);
          if (!cancelled) {
            setCaseData(response.data.data);
          }
        } catch (err) {
          // Case may not exist, that's okay
        } finally {
          if (!cancelled) {
            setIsLoadingCase(false);
          }
        }
      };
      void fetchCase();
    }
    return () => {
      cancelled = true;
    };
  }, [caseIdParam]);

  // Required-field errors — only shown after first submit attempt
  const caseIdError =
    submitted && !caseIdParam ? 'A case must be selected to log a session.' : undefined;
  const sessionDateError = submitted && !sessionDate ? 'Session date is required' : undefined;
  const sessionTimeError = submitted && !sessionTime ? 'Session time is required' : undefined;
  const sessionModeError = submitted && !sessionMode ? 'Modality is required' : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!caseIdParam || !sessionDate || !sessionTime || !sessionMode) {
      onValidationError();
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const session = await sessionsService.create({
        caseId: caseIdParam,
        type: sessionType,
        // TODO [PV-backlog]: widen Session.mode to string once sessions.ts enum is migrated
        mode: sessionMode as 'face_to_face' | 'video' | 'phone' | 'chat',
        status:
          sessionStatus === 'completed'
            ? 'completed'
            : sessionStatus === 'no_show'
              ? 'no_show'
              : 'cancelled',
        scheduledDate: sessionDate || null,
        scheduledTime: sessionTime || null,
        duration: parseInt(duration, 10),
        notes: notes || null,
      });

      // If session was marked as completed, also call complete endpoint
      if (sessionStatus === 'completed' && session.data.data.id) {
        try {
          await sessionsService.complete(session.data.data.id, {
            notes: notes || undefined,
            duration: parseInt(duration, 10),
          });
        } catch {
          // Complete may fail if already completed, that's okay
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

      <form ref={formRef} noValidate onSubmit={handleSubmit}>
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
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                error={sessionDateError}
              />
              <Input
                label="Session Time"
                type="time"
                required
                value={sessionTime}
                onChange={(e) => setSessionTime(e.target.value)}
                error={sessionTimeError}
              />
              <NativeSelectField
                label="Duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              >
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
              </NativeSelectField>
              <ReferenceSelect
                category="modality"
                label="Modality"
                required
                value={sessionMode}
                onValueChange={setSessionMode}
                error={sessionModeError}
              />
              <NativeSelectField
                label="Session Status"
                value={sessionStatus}
                onChange={(e) => setSessionStatus(e.target.value as typeof sessionStatus)}
              >
                <option value="completed">Completed</option>
                <option value="no_show">No Show</option>
                <option value="cancelled">Cancelled</option>
              </NativeSelectField>
              <NativeSelectField
                label="Session Category"
                value={sessionType}
                onChange={(e) => setSessionType(e.target.value as typeof sessionType)}
              >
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
              <Textarea
                label="Presenting Issue / Focus of Session"
                rows={3}
                placeholder="What was the primary focus of this session?"
              />
              <Textarea
                label="Session Summary"
                rows={5}
                placeholder="Summarize the session content and client response..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <Textarea
                label="Interventions Used"
                textareaSize="sm"
                rows={2}
                placeholder="List therapeutic interventions or techniques used..."
              />
              <Textarea
                label="Plan / Next Steps"
                textareaSize="sm"
                rows={2}
                placeholder="Treatment plan and goals for next session..."
              />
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
              <NativeSelectField label="Current Risk Level">
                <option value="none">No Risk Identified</option>
                <option value="low">Low Risk</option>
                <option value="medium">Medium Risk</option>
                <option value="high">High Risk - Requires Review</option>
                <option value="imminent">Imminent Risk - Immediate Action Required</option>
              </NativeSelectField>
              <NativeSelectField label="Client Progress">
                <option value="improving">Improving</option>
                <option value="stable">Stable</option>
                <option value="declining">Declining</option>
                <option value="crisis">In Crisis</option>
              </NativeSelectField>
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
