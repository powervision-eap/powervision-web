'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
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
  ReferenceSelect,
} from '@/components/ui';
import { casesService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { caseSchema, type CaseInput } from '@/lib/validators';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

export default function NewCasePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const router = useRouter();
  // TC-7.2: Route guard — redirect without session_log:create
  const { canCreate } = useModulePermissions('session_log');
  const { user } = useAuthStore();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CaseInput>({
    resolver: zodResolver(caseSchema),
    mode: 'onTouched',
    defaultValues: {
      priority: 'normal',
      sessionLimit: 6,
    },
  });

  useEffect(() => {
    if (!user) return;
    if (!canCreate) router.replace('/dashboard/cases');
  }, [user, canCreate, router]);

  const onSubmit = async (data: CaseInput) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      // TODO [PV-backlog]: add `preferredLanguage: data.preferredLanguage || undefined`
      // once the backend Case entity and DTO include a `preferred_language` column.
      // The field is reference-data-driven (category: 'language') and collected here
      // but intentionally omitted from the payload until the backend supports it.
      const response = await casesService.create({
        employeeId: data.employeeId,
        accountId: data.accountId || undefined,
        categoryCode: data.categoryCode || undefined,
        priority: data.priority ?? 'normal',
        summary: data.summary ?? data.presentingIssue ?? '',
        description: data.presentingIssue || undefined,
        sessionLimit: data.sessionLimit ?? 6,
      });
      addToast({
        type: 'success',
        title: 'Case created',
        message: `Case ${response.data.data.caseNumber} has been created successfully.`,
      });
      router.push(`/dashboard/cases/${response.data.data.id}`);
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user || !canCreate) return null;

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Create New Case"
        description="Open a new case for an employee"
        breadcrumbs={[{ label: 'Cases', href: '/dashboard/cases' }, { label: 'New Case' }]}
      />

      {apiError && (
        <div className="mb-6 rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-700">{apiError}</p>
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit(onSubmit, onValidationError)} noValidate>
        {/* Employee Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Employee Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Employee ID"
                placeholder="Search by employee ID"
                hint="Enter the employee's ID to auto-fill information"
                required
                error={errors.employeeId?.message}
                {...register('employeeId')}
              />
              <NativeSelectField
                label="Account"
                error={errors.accountId?.message}
                {...register('accountId')}
              >
                <option value="">Select company account</option>
                <option value="acme">Acme Corporation</option>
                <option value="globex">Globex Industries</option>
                <option value="initech">Initech</option>
                <option value="umbrella">Umbrella Corp</option>
              </NativeSelectField>
            </div>
          </CardContent>
        </Card>

        {/* Case Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Case Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <NativeSelectField
                label="Case Type"
                error={errors.categoryCode?.message}
                {...register('categoryCode')}
              >
                <option value="">Select case type</option>
                <option value="counseling">Counseling</option>
                <option value="legal">Legal Assistance</option>
                <option value="financial">Financial Guidance</option>
                <option value="worklife">Work-Life Balance</option>
                <option value="crisis">Crisis Intervention</option>
                <option value="substance">Substance Abuse</option>
                <option value="family">Family Support</option>
              </NativeSelectField>
              <NativeSelectField
                label="Priority"
                error={errors.priority?.message}
                {...register('priority')}
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </NativeSelectField>
              <NativeSelectField
                label="Referral Source"
                error={errors.referralSource?.message}
                {...register('referralSource')}
              >
                <option value="">How was this case referred?</option>
                <option value="hotline">Hotline Call</option>
                <option value="self">Self-Referral</option>
                <option value="manager">Manager Referral</option>
                <option value="hr">HR Referral</option>
                <option value="provider">Provider Referral</option>
              </NativeSelectField>
              <Input
                label="Sessions Authorized"
                type="number"
                placeholder="e.g., 6"
                hint="Number of sessions covered"
                {...register('sessionLimit')}
              />
            </div>
            <div className="mt-4">
              <Input
                label="Summary"
                placeholder="Brief summary of the case"
                error={errors.summary?.message}
                {...register('summary')}
              />
            </div>
            <div className="mt-4">
              <Textarea
                label="Presenting Issue"
                rows={4}
                placeholder="Describe the employee's presenting issue..."
                error={errors.presentingIssue?.message}
                {...register('presentingIssue')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Provider Assignment */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Provider Assignment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <NativeSelectField
                label="Assigned Provider"
                hint="Leave unassigned to match based on availability"
                error={errors.assignedProvider?.message}
                {...register('assignedProvider')}
              >
                <option value="">Select a provider</option>
                <option value="dr-smith">Dr. Sarah Smith - Counseling</option>
                <option value="dr-johnson">Dr. Michael Johnson - Substance Abuse</option>
                <option value="dr-williams">Dr. Emily Williams - Family Therapy</option>
                <option value="unassigned">Unassigned - Match Later</option>
              </NativeSelectField>
              <Controller
                name="preferredLanguage"
                control={control}
                render={({ field }) => (
                  <ReferenceSelect
                    category="language"
                    label="Preferred Language"
                    value={field.value ?? ''}
                    onValueChange={field.onChange}
                    error={errors.preferredLanguage?.message}
                    hint="Language the provider should be able to conduct sessions in"
                  />
                )}
              />
            </div>
            <div className="mt-4">
              <Textarea
                label="Special Requirements"
                rows={3}
                placeholder="Any special requirements or accommodations needed..."
                error={errors.specialRequirements?.message}
                {...register('specialRequirements')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Initial Appointment */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Initial Appointment (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input label="Preferred Date" type="date" {...register('preferredDate')} />
              <NativeSelectField
                label="Preferred Time"
                error={errors.preferredTime?.message}
                {...register('preferredTime')}
              >
                <option value="">Select preferred time</option>
                <option value="morning">Morning (9am - 12pm)</option>
                <option value="afternoon">Afternoon (12pm - 5pm)</option>
                <option value="evening">Evening (5pm - 8pm)</option>
                <option value="any">Any Time</option>
              </NativeSelectField>
              <NativeSelectField
                label="Session Type"
                error={errors.sessionType?.message}
                {...register('sessionType')}
              >
                <option value="">Select session type</option>
                <option value="video">Video Call</option>
                <option value="phone">Phone Call</option>
                <option value="in-person">In-Person</option>
              </NativeSelectField>
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/cases">Cancel</Link>
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText="Creating...">
            Create Case
          </Button>
        </div>
      </form>
    </div>
  );
}
