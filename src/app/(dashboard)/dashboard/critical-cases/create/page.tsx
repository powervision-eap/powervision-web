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
  Badge,
  PageHeader,
  Input,
  Textarea,
  NativeSelectField,
} from '@/components/ui';
import { criticalCasesService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { criticalCaseSchema, type CriticalCaseInput } from '@/lib/validators';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

export default function CreateCriticalCasePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const router = useRouter();
  // TC-7.2: Route guard — critical_case:create required
  const { canCreate } = useModulePermissions('critical_case');
  const { user } = useAuthStore();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CriticalCaseInput>({
    resolver: zodResolver(criticalCaseSchema),
    mode: 'onTouched',
    defaultValues: {
      riskLevel: 'high' as const,
    },
  });

  const riskLevel = watch('riskLevel', 'high');

  useEffect(() => {
    if (!user) return;
    if (!canCreate) router.replace('/dashboard/critical-cases');
  }, [user, canCreate, router]);

  const onSubmit = async (data: CriticalCaseInput) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const response = await criticalCasesService.create({
        caseId: data.caseId,
        riskLevel: data.riskLevel,
        riskType: data.category,
        assessmentNotes: data.description || undefined,
        actionTaken: data.actionsTaken || undefined,
      });
      addToast({
        type: 'success',
        title: 'Critical case reported',
        message: 'The critical case has been flagged and relevant teams notified.',
      });
      router.push(`/dashboard/critical-cases/${response.data.data.id}/assess`);
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user || !canCreate) return null;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Report Critical Case"
        description="Flag a case as critical and initiate risk monitoring"
        breadcrumbs={[
          { label: 'Critical Cases', href: '/dashboard/critical-cases' },
          { label: 'Report' },
        ]}
      />

      {/* Warning Banner */}
      <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
        <div className="flex items-start gap-3">
          <svg
            className="mt-0.5 h-6 w-6 flex-shrink-0 text-danger-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <div>
            <p className="text-danger-900 font-medium">Important</p>
            <p className="text-sm text-danger-700">
              If there is imminent danger to life, please call emergency services (911) immediately
              before completing this form.
            </p>
          </div>
        </div>
      </div>

      {apiError && (
        <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-700">{apiError}</p>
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
              <Input
                label="Link to Case ID"
                placeholder="Enter case ID"
                required
                error={errors.caseId?.message}
                {...register('caseId')}
              />
              <Input label="Brief Summary" placeholder="Brief summary of the critical situation" />
            </div>
          </CardContent>
        </Card>

        {/* Risk Classification */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Risk Classification</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Risk Level <span className="text-danger-500">*</span>
                </label>
                {errors.riskLevel && (
                  <p className="mb-2 text-sm text-danger-600">{errors.riskLevel.message}</p>
                )}
                <div className="space-y-2">
                  {[
                    {
                      value: 'critical' as const,
                      label: 'Critical',
                      desc: 'Immediate danger to life - requires emergency response',
                      color: 'danger',
                    },
                    {
                      value: 'high' as const,
                      label: 'High',
                      desc: 'Serious risk within 24-48 hours - requires urgent intervention',
                      color: 'danger',
                    },
                    {
                      value: 'medium' as const,
                      label: 'Medium',
                      desc: 'Elevated risk - requires close monitoring and follow-up',
                      color: 'warning',
                    },
                    {
                      value: 'low' as const,
                      label: 'Low',
                      desc: 'Potential risk factors identified - standard monitoring',
                      color: 'info',
                    },
                  ].map((level) => (
                    <label
                      key={level.value}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-secondary-200 p-3 transition-all duration-200 hover:border-primary-200"
                    >
                      <input
                        type="radio"
                        value={level.value}
                        checked={riskLevel === level.value}
                        onChange={() => setValue('riskLevel', level.value)}
                        className="mt-1"
                        required
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-secondary-900">{level.label}</span>
                          <Badge variant={level.color as 'danger' | 'warning' | 'info'}>
                            {level.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-secondary-500">{level.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <NativeSelectField
                label="Risk Category"
                required
                error={errors.category?.message}
                {...register('category')}
              >
                <option value="">Select category</option>
                <option value="suicidal">Suicidal Ideation</option>
                <option value="self-harm">Self-Harm</option>
                <option value="homicidal">Homicidal Ideation</option>
                <option value="domestic">Domestic Violence</option>
                <option value="child-abuse">Child Abuse/Neglect</option>
                <option value="elder-abuse">Elder Abuse/Neglect</option>
                <option value="substance">Substance Abuse Emergency</option>
                <option value="psychotic">Psychotic Episode</option>
                <option value="other">Other Critical Risk</option>
              </NativeSelectField>
            </div>
          </CardContent>
        </Card>

        {/* Risk Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Risk Screening Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Textarea
                label="Describe the Risk Situation"
                required
                rows={4}
                placeholder="Provide detailed description of the risk situation, including specific statements or behaviors observed..."
                error={errors.description?.message}
                {...register('description')}
              />
              <Textarea
                label="Protective Factors"
                rows={2}
                placeholder="List any protective factors present (support system, future plans, etc.)..."
                error={errors.protectiveFactors?.message}
                {...register('protectiveFactors')}
              />
              <Textarea
                label="Immediate Actions Taken"
                required
                rows={2}
                placeholder="Document any immediate actions already taken..."
                error={errors.actionsTaken?.message}
                {...register('actionsTaken')}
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
                  Notify Clinical Supervisor
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Notify Risk Management Team
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Notify Account HR Contact
                </span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/critical-cases">Cancel</Link>
          </Button>
          <Button
            type="submit"
            variant="danger"
            isLoading={isSubmitting}
            loadingText="Submitting..."
          >
            Submit Critical Case Report
          </Button>
        </div>
      </form>
    </div>
  );
}
