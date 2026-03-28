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
  Badge,
  PageHeader,
  TextLink,
  NativeSelectField,
  Textarea,
} from '@/components/ui';
import {
  criticalCasesService,
  type CriticalCase,
  type RiskFactor,
  type SafetyPlan,
} from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useModulePermissions } from '@/hooks/usePermission';
import {
  riskScreeningSchema,
  type RiskScreeningFormData,
} from '@/lib/validators/risk-screening-schemas';

const riskConfig: Record<
  string,
  { label: string; variant: 'danger' | 'warning' | 'info' | 'secondary' }
> = {
  critical: { label: 'Critical', variant: 'danger' },
  high: { label: 'High', variant: 'danger' },
  medium: { label: 'Medium', variant: 'warning' },
  low: { label: 'Low', variant: 'info' },
};

export default function AssessCriticalCasePage() {
  const params = useParams();
  const criticalCaseId = params.id as string;

  const [criticalCase, setCriticalCase] = useState<CriticalCase | null>(null);
  const [riskFactors, setRiskFactors] = useState<RiskFactor[]>([]);
  const [safetyPlan, setSafetyPlan] = useState<SafetyPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();
  const { canUpdate } = useModulePermissions('critical_case');

  // RHF form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors: formErrors },
  } = useForm<RiskScreeningFormData>({
    resolver: zodResolver(riskScreeningSchema),
    mode: 'onTouched',
    defaultValues: {
      updatedRiskLevel: 'low',
      screeningNotes: '',
    },
  });

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const [caseResponse, riskResponse] = await Promise.all([
          criticalCasesService.getById(criticalCaseId),
          criticalCasesService.getRiskFactors(criticalCaseId),
        ]);
        if (!cancelled) {
          setCriticalCase(caseResponse.data.data);
          setRiskFactors(riskResponse.data.data);
          // Prefill risk level from fetched case
          reset({
            updatedRiskLevel: caseResponse.data.data
              .riskLevel as RiskScreeningFormData['updatedRiskLevel'],
            screeningNotes: '',
          });
        }

        try {
          const safetyResponse = await criticalCasesService.getSafetyPlan(criticalCaseId);
          if (!cancelled) setSafetyPlan(safetyResponse.data.data);
        } catch {
          // Safety plan may not exist yet
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [criticalCaseId, reset]);

  const onSubmit = async (data: RiskScreeningFormData) => {
    setIsSubmitting(true);
    try {
      await criticalCasesService.review(criticalCaseId, {
        resolutionNotes: data.screeningNotes,
      });

      if (data.updatedRiskLevel !== criticalCase?.riskLevel) {
        await criticalCasesService.update(criticalCaseId, {
          riskLevel: data.updatedRiskLevel as CriticalCase['riskLevel'],
        });
      }

      addToast({
        type: 'success',
        title: 'Screening submitted',
        message: 'The risk screening has been recorded.',
      });

      const caseResponse = await criticalCasesService.getById(criticalCaseId);
      setCriticalCase(caseResponse.data.data);
      reset({
        updatedRiskLevel: caseResponse.data.data
          .riskLevel as RiskScreeningFormData['updatedRiskLevel'],
        screeningNotes: '',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-secondary-100" />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  if (!criticalCase) return null;

  const risk = riskConfig[criticalCase.riskLevel] ?? riskConfig.low;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Risk Screening"
        description={`Critical Case ${criticalCase.id.slice(0, 8)}`}
        breadcrumbs={[
          { label: 'Critical Cases', href: '/dashboard/critical-cases' },
          { label: criticalCase.id.slice(0, 8) },
          { label: 'Assess' },
        ]}
      />

      {/* Current Status */}
      <Card className="border-l-4 border-l-danger-500">
        <CardContent>
          <div className="flex items-start justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Badge variant={risk?.variant} size="lg">
                  Current Risk: {risk?.label}
                </Badge>
              </div>
              <p className="font-medium text-secondary-900">{criticalCase.riskType}</p>
              <p className="text-sm text-secondary-500">
                {criticalCase.assessmentNotes || 'No screening notes'}
              </p>
              <TextLink href={`/dashboard/cases/${criticalCase.caseId}`} className="mt-1 text-sm">
                Case: {criticalCase.caseId.slice(0, 8)}
              </TextLink>
            </div>
            <div className="text-right text-sm text-secondary-500">
              <p>Reported: {new Date(criticalCase.createdAt).toLocaleString()}</p>
              <p>By: {criticalCase.assessedBy}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Risk Factors */}
        <Card>
          <CardHeader>
            <CardTitle>Risk Factors</CardTitle>
          </CardHeader>
          <CardContent>
            {riskFactors.length === 0 ? (
              <p className="text-secondary-500">No risk factors documented yet.</p>
            ) : (
              <div className="space-y-3">
                {riskFactors.map((factor) => (
                  <div key={factor.id} className="rounded-xl bg-secondary-50 p-3">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="font-medium text-secondary-900">{factor.factor}</span>
                      <Badge
                        variant={
                          factor.severity === 'high'
                            ? 'danger'
                            : factor.severity === 'medium'
                              ? 'warning'
                              : 'info'
                        }
                        size="sm"
                      >
                        {factor.severity}
                      </Badge>
                    </div>
                    {factor.notes && <p className="text-sm text-secondary-600">{factor.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="justify-start">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                Call Client
              </Button>
              <Button variant="outline" className="justify-start">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Schedule Follow-up
              </Button>
              <Button variant="outline" className="justify-start">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                Email Supervisor
              </Button>
              <Button
                variant="outline"
                className="justify-start border-danger-200 text-danger-600 hover:bg-danger-50"
              >
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                Emergency Alert
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Safety Plan */}
      {safetyPlan && (
        <Card>
          <CardHeader>
            <CardTitle>Safety Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <p className="mb-2 text-sm font-medium text-secondary-500">Warning Signals</p>
                <ul className="list-inside list-disc space-y-1 text-secondary-700">
                  {safetyPlan.warningSignals.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-secondary-500">Coping Strategies</p>
                <ul className="list-inside list-disc space-y-1 text-secondary-700">
                  {safetyPlan.copingStrategies.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-secondary-500">Reasons for Living</p>
                <ul className="list-inside list-disc space-y-1 text-secondary-700">
                  {safetyPlan.reasonsForLiving.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-secondary-500">Environment Safety</p>
                <ul className="list-inside list-disc space-y-1 text-secondary-700">
                  {safetyPlan.environmentSafety.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* New Screening Form */}
      <Card>
        <CardHeader>
          <CardTitle>New Screening</CardTitle>
        </CardHeader>
        <CardContent>
          <form ref={formRef} noValidate onSubmit={handleSubmit(onSubmit, onValidationError)}>
            <div className="mb-4">
              <NativeSelectField
                label="Current Risk Level"
                {...register('updatedRiskLevel')}
                error={formErrors.updatedRiskLevel?.message}
              >
                <option value="critical">Critical - Active danger</option>
                <option value="high">High - Serious concern</option>
                <option value="medium">Medium - Elevated risk</option>
                <option value="low">Low - Monitoring</option>
              </NativeSelectField>
            </div>
            <div className="mb-4">
              <Textarea
                label="Screening Notes"
                required
                rows={4}
                placeholder="Document current status, observations, and clinical judgment..."
                {...register('screeningNotes')}
                error={formErrors.screeningNotes?.message}
              />
            </div>
            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Actions Taken
              </label>
              <div className="space-y-2">
                {[
                  'Made follow-up call',
                  'Updated safety plan',
                  'Contacted emergency contact',
                  'Notified supervisor',
                  'Scheduled emergency session',
                  'Provided crisis resources',
                ].map((action) => (
                  <label key={action} className="flex items-center gap-2">
                    <input type="checkbox" className="h-4 w-4 rounded text-primary-600" />
                    <span className="text-sm text-secondary-700">{action}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" asChild>
                <Link href="/dashboard/critical-cases">Cancel</Link>
              </Button>
              {canUpdate && (
                <Button type="submit" isLoading={isSubmitting} loadingText="Submitting...">
                  Submit Screening
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
