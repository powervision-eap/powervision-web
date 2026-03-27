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
  NativeSelectField,
  Textarea,
} from '@/components/ui';
import { hotlineService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { quickRegisterSchema, type QuickRegisterInput } from '@/lib/validators';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

export default function QuickRegisterPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // email is outside the schema because it is optional on this form but IS sent to the service
  // phone is collected for operator reference only — not sent (backend DTO excludes it)
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const router = useRouter();
  // TC-7.2: Route guard — hotline_portal:create required
  const { canCreate } = useModulePermissions('hotline_portal');
  const { user } = useAuthStore();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<QuickRegisterInput>({
    resolver: zodResolver(quickRegisterSchema),
    mode: 'onTouched',
  });

  useEffect(() => {
    if (!user) return;
    if (!canCreate) router.replace('/dashboard/hotline');
  }, [user, canCreate, router]);

  const onSubmit = async (data: QuickRegisterInput) => {
    setIsSubmitting(true);
    setError(null);

    try {
      // Use a placeholder hotline log ID for quick register
      // In practice, this would be linked to an active call
      await hotlineService.quickRegister('current', {
        firstName: data.firstName,
        lastName: data.lastName,
        email,
        accountId: data.accountId,
      });
      addToast({
        type: 'success',
        title: 'Employee registered',
        message: `${data.firstName} ${data.lastName} has been registered and is ready for call logging.`,
      });
      router.push('/dashboard/hotline/call-log');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user || !canCreate) return null;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Quick Register"
        description="Quickly register a caller who is not in the system"
        breadcrumbs={[
          { label: 'Hotline', href: '/dashboard/hotline' },
          { label: 'Quick Register' },
        ]}
      />

      {error && (
        <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit(onSubmit, onValidationError)} noValidate>
        {/* Basic Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Caller Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="First Name"
                placeholder="John"
                required
                error={errors.firstName?.message}
                {...register('firstName')}
              />
              <Input
                label="Last Name"
                placeholder="Doe"
                required
                error={errors.lastName?.message}
                {...register('lastName')}
              />
              <Input
                label="Email"
                type="email"
                placeholder="john.doe@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Phone"
                type="tel"
                placeholder="(555) 123-4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                hint="Stored locally for operator reference only — not saved to the record."
              />
            </div>
          </CardContent>
        </Card>

        {/* Employment */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Employment Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <NativeSelectField
                label="Account"
                required
                error={errors.accountId?.message}
                {...register('accountId')}
              >
                <option value="">Select company account</option>
                <option value="acme">Acme Corporation</option>
                <option value="globex">Globex Industries</option>
                <option value="initech">Initech</option>
                <option value="umbrella">Umbrella Corp</option>
              </NativeSelectField>
              <Input
                label="Employee ID"
                placeholder="EMP-XXXXXX"
                hint="If known"
                error={errors.employeeId?.message}
                {...register('employeeId')}
              />
              <Input label="Department" placeholder="e.g., Engineering, HR" />
              <Input label="Job Title" placeholder="e.g., Software Engineer" />
            </div>
          </CardContent>
        </Card>

        {/* Verification */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Verification</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <NativeSelectField label="Verification Method">
                <option value="">Select verification method</option>
                <option value="dob">Date of Birth</option>
                <option value="ssn">Last 4 SSN</option>
                <option value="empid">Employee ID</option>
                <option value="manager">Manager Verification</option>
                <option value="hr">HR Verification</option>
              </NativeSelectField>
              <Input label="Verification Data" placeholder="Enter verification data" />
              <div className="rounded-xl bg-warning-50 p-4">
                <p className="text-sm text-warning-700">
                  <strong>Note:</strong> Quick registrations require HR verification within 24
                  hours. The employee will have limited access until verified.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reason */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Call Reason</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <NativeSelectField label="Reason for Call" className="mb-4">
                <option value="">Select reason</option>
                <option value="counseling">Counseling Request</option>
                <option value="crisis">Crisis Support</option>
                <option value="info">Information Request</option>
                <option value="worklife">Work-Life Resources</option>
                <option value="legal">Legal Consultation</option>
                <option value="financial">Financial Consultation</option>
              </NativeSelectField>
              <Textarea label="Additional Notes" rows={3} placeholder="Notes about the call..." />
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/hotline">Cancel</Link>
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText="Registering...">
            Register & Log Call
          </Button>
        </div>
      </form>
    </div>
  );
}
