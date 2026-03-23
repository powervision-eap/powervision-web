'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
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

export default function EditEmployeePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();
  const { user } = useAuthStore();
  const isHrRole = user?.isHrPoc === true;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<EmployeeInput>({
    resolver: zodResolver(employeeSchema),
    mode: 'onTouched',
  });

  const watchedStatus = watch('status');

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        const [empRes, accRes] = await Promise.all([
          employeesService.getById(id),
          accountsService.list({ limit: 100 }),
        ]);
        if (!cancelled) {
          const emp = empRes.data.data;
          setAccounts(accRes.data.data);
          reset({
            firstName: emp.firstName,
            lastName: emp.lastName,
            email: emp.email,
            phone: emp.phone ?? '',
            employeeId: emp.employeeCode,
            department: emp.department ?? '',
            accountId: emp.accountId,
            gender: emp.gender ?? '',
            dateOfBirth: emp.dateOfBirth ?? '',
            jobTitle: emp.designation ?? '',
            hireDate: emp.hireDate ?? '',
            workLocation: emp.location ?? '',
            division: emp.division ?? '',
            businessUnit: emp.businessUnit ?? '',
            entity: emp.entity ?? '',
            status: emp.status ?? undefined,
            separationDate: emp.separationDate ?? '',
          });
          setIsLoading(false);
          setIsLoadingAccounts(false);
        }
      } catch (err) {
        if (!cancelled) {
          setApiError(getErrorMessage(err));
          setIsLoading(false);
          setIsLoadingAccounts(false);
        }
      }
    };
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [id, reset]);

  const onSubmit = async (data: EmployeeInput) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      await employeesService.update(id, {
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
        title: 'Employee updated',
        message: 'Employee details have been saved.',
      });

      router.push(`/dashboard/employees/${id}`);
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-secondary-100" />
        <div className="h-64 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Edit Employee"
        description="Update employee information"
        breadcrumbs={[
          { label: 'Employees', href: '/dashboard/employees' },
          { label: 'Employee', href: `/dashboard/employees/${id}` },
          { label: 'Edit' },
        ]}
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
              <NativeSelectField label="Gender" {...register('gender')}>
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
              <NativeSelectField
                label="Account"
                required
                error={errors.accountId?.message}
                disabled={isLoadingAccounts}
                {...register('accountId')}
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
                  placeholder="e.g., Engineering"
                  {...register('department')}
                />
              )}
              <Input
                label="Job Title"
                placeholder="e.g., Software Engineer"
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
                <option value="">Select status</option>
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

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href={`/dashboard/employees/${id}`}>Cancel</Link>
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText="Saving...">
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
