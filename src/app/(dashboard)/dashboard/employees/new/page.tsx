'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  PageHeader,
  NativeSelectField,
} from '@/components/ui';
import { employeesService, accountsService } from '@/lib/services';
import type { Account } from '@/lib/services/accounts';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useAuthStore } from '@/stores/auth-store';
import { employeeSchema, type EmployeeInput } from '@/lib/validators';

function NewEmployeePageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedAccountId = searchParams.get('accountId');

  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();
  const { user } = useAuthStore();
  const isHrRole = user?.isHrPoc === true;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [preselectedAccountName, setPreselectedAccountName] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchAccounts = async () => {
      try {
        setIsLoadingAccounts(true);
        if (preselectedAccountId) {
          const res = await accountsService.getById(preselectedAccountId);
          if (!cancelled) {
            setAccounts([res.data.data]);
            setPreselectedAccountName(res.data.data.name);
          }
        } else {
          const res = await accountsService.list({ limit: 100 });
          if (!cancelled) setAccounts(res.data.data);
        }
      } catch {
        // silently fail — dropdown stays empty with placeholder
      } finally {
        if (!cancelled) setIsLoadingAccounts(false);
      }
    };
    void fetchAccounts();
    return () => {
      cancelled = true;
    };
  }, [preselectedAccountId]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EmployeeInput>({
    resolver: zodResolver(employeeSchema),
    mode: 'onTouched',
    defaultValues: {
      accountId: preselectedAccountId || '',
    },
  });

  const watchedStatus = watch('status');

  // Re-sync value after accounts load (RHF may initialize before async fetch completes)
  useEffect(() => {
    if (preselectedAccountId && !isLoadingAccounts) {
      setValue('accountId', preselectedAccountId);
    }
  }, [preselectedAccountId, isLoadingAccounts, setValue]);

  const onSubmit = async (data: EmployeeInput) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      await employeesService.create({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone || null,
        employeeCode: data.employeeId,
        accountId: data.accountId,
        department: data.department || null,
        designation: data.jobTitle || null,
        gender: data.gender || null,
        dateOfBirth: data.dateOfBirth || null,
        hireDate: data.hireDate || null,
        location: data.workLocation || null,
        division: data.division || null,
        businessUnit: data.businessUnit || null,
        entity: data.entity || null,
        status: data.status || undefined,
        separationDate: data.separationDate || null,
      });

      addToast({
        type: 'success',
        title: 'Employee added',
        message: 'The new employee has been added successfully.',
      });

      router.push(
        preselectedAccountId
          ? `/dashboard/accounts/${preselectedAccountId}`
          : '/dashboard/employees',
      );
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Add Employee"
        description="Register a new employee in the system"
        breadcrumbs={
          preselectedAccountId
            ? [
                { label: 'Accounts', href: '/dashboard/accounts' },
                {
                  label: preselectedAccountName || 'Account',
                  href: `/dashboard/accounts/${preselectedAccountId}`,
                },
                { label: 'Add Employee' },
              ]
            : [{ label: 'Employees', href: '/dashboard/employees' }, { label: 'Add Employee' }]
        }
      />

      {apiError && (
        <div className="mb-6 rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{apiError}</p>
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit(onSubmit, onValidationError)} noValidate>
        {/* Personal Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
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
                required
                error={errors.email?.message}
                {...register('email')}
              />
              <Input label="Phone" type="tel" placeholder="(555) 123-4567" {...register('phone')} />
              <Input label="Date of Birth" type="date" {...register('dateOfBirth')} />
              <NativeSelectField
                label="Gender"
                error={errors.gender?.message}
                {...register('gender')}
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer-not">Prefer not to say</option>
              </NativeSelectField>
            </div>
          </CardContent>
        </Card>

        {/* Employment Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Employment Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Employee ID"
                placeholder="EMP-001234"
                required
                hint="Unique employee identifier"
                error={errors.employeeId?.message}
                {...register('employeeId')}
              />
              {/* TODO: Sprint 4 — auto-populate for HR Admin via user.accountId or HR POC linkage.
                  The backend User entity has no accountId column yet; until that column + auth
                  context update ships, HR Admins must manually select their account here. */}
              <NativeSelectField
                label="Account"
                required
                error={errors.accountId?.message}
                {...register('accountId')}
                disabled={isLoadingAccounts || !!preselectedAccountId}
                hint={preselectedAccountId ? 'Pre-selected from account page' : undefined}
              >
                <option value="">
                  {isLoadingAccounts ? 'Loading accounts...' : 'Select company account'}
                </option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </NativeSelectField>
              {!isHrRole && (
                <Input
                  label="Department"
                  placeholder="e.g., Engineering, HR, Sales"
                  {...register('department')}
                />
              )}
              <Input
                label="Job Title"
                placeholder="e.g., Software Engineer, Manager"
                {...register('jobTitle')}
              />
              <Input
                label="Hire Date"
                type="date"
                required
                error={errors.hireDate?.message}
                {...register('hireDate')}
              />
              <Input
                label="Work Location"
                placeholder="e.g., New York, Remote"
                {...register('workLocation')}
              />
              <Input
                label="Division"
                placeholder="e.g., Operations, Technology"
                {...register('division')}
              />
              <Input
                label="Business Unit"
                placeholder="e.g., Retail Banking, Corporate"
                {...register('businessUnit')}
              />
              <Input label="Entity" placeholder="e.g., HQ, Subsidiary" {...register('entity')} />
              <NativeSelectField
                label="Status"
                error={errors.status?.message}
                {...register('status')}
              >
                <option value="">Default (Pending)</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="inactive">Inactive</option>
                <option value="separated">Separated</option>
              </NativeSelectField>
              {watchedStatus === 'separated' && (
                <Input
                  label="Separation Date"
                  type="date"
                  required
                  error={errors.separationDate?.message}
                  {...register('separationDate')}
                />
              )}
            </div>
          </CardContent>
        </Card>

        {/* Emergency Contact */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Emergency Contact (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input label="Contact Name" placeholder="Jane Doe" {...register('emergencyName')} />
              <Input
                label="Relationship"
                placeholder="e.g., Spouse, Parent"
                {...register('emergencyRelation')}
              />
              <Input
                label="Phone"
                type="tel"
                placeholder="(555) 987-6543"
                {...register('emergencyPhone')}
              />
              <Input
                label="Email"
                type="email"
                placeholder="jane.doe@email.com"
                {...register('emergencyEmail')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link
              href={
                preselectedAccountId
                  ? `/dashboard/accounts/${preselectedAccountId}`
                  : '/dashboard/employees'
              }
            >
              Cancel
            </Link>
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText="Adding...">
            Add Employee
          </Button>
        </div>
      </form>
    </div>
  );
}

// Wrapping in Suspense is required by Next.js 14 App Router when useSearchParams()
// is called inside a client component — prevents the build warning and ensures the
// route participates in the suspense tree correctly.
export default function NewEmployeePage() {
  return (
    <Suspense>
      <NewEmployeePageInner />
    </Suspense>
  );
}
