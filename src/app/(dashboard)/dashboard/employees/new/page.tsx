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
import { employeesService, accountsService, referenceDataService } from '@/lib/services';
import type { Account } from '@/lib/services/accounts';
import type { ReferenceItem } from '@/lib/services/reference-data';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useAuthStore } from '@/stores/auth-store';
import { employeeSchema, type EmployeeInput } from '@/lib/validators';

const EMPLOYEE_REF_CATEGORIES = [
  'employee_department',
  'employee_division',
  'employee_work_location',
  'employee_business_unit',
  'employee_entity',
] as const;

type EmployeeRefCategory = (typeof EMPLOYEE_REF_CATEGORIES)[number];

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
  const [selectedAccountCompanyCode, setSelectedAccountCompanyCode] = useState<string | null>(null);
  const [refDataByCategory, setRefDataByCategory] = useState<
    Partial<Record<EmployeeRefCategory, ReferenceItem[]>>
  >({});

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
            setSelectedAccountCompanyCode(res.data.data.companyCode);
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
  const watchedAccountId = watch('accountId');

  // Derive companyCode from the selected account
  useEffect(() => {
    if (!watchedAccountId) {
      setSelectedAccountCompanyCode(null);
      setRefDataByCategory({});
      return;
    }
    const matched = accounts.find((a) => a.id === watchedAccountId);
    setSelectedAccountCompanyCode(matched?.companyCode ?? null);
  }, [watchedAccountId, accounts]);

  // Fetch account-scoped reference data whenever the account selection changes
  useEffect(() => {
    if (!watchedAccountId) return;
    let cancelled = false;
    const fetchRefData = async () => {
      try {
        const results = await Promise.all(
          EMPLOYEE_REF_CATEGORIES.map((cat) =>
            referenceDataService
              .getByCategory(cat, watchedAccountId)
              .then((res) => ({ cat, items: res.data.data })),
          ),
        );
        if (!cancelled) {
          const map: Partial<Record<EmployeeRefCategory, ReferenceItem[]>> = {};
          for (const { cat, items } of results) {
            map[cat] = items;
          }
          setRefDataByCategory(map);
        }
      } catch {
        // fallback: keep all fields as free-text
      }
    };
    void fetchRefData();
    return () => {
      cancelled = true;
    };
  }, [watchedAccountId]);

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
        phone: data.phone || undefined,
        employeeNumber: data.employeeId,
        accountId: data.accountId,
        department: data.department || undefined,
        position: data.jobTitle || undefined,
        gender: data.gender || undefined,
        dateOfBirth: data.dateOfBirth || undefined,
        hireDate: data.hireDate,
        officeLocation: data.workLocation || undefined,
        division: data.division || undefined,
        businessUnit: data.businessUnit || undefined,
        entity: data.entity || undefined,
        status: data.status || undefined,
        separationDate: data.separationDate || undefined,
        // companyCode is intentionally omitted — backend auto-populates from account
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

  /** Render a dropdown if account-scoped ref items exist, otherwise free-text input */
  const renderOrgField = (
    category: EmployeeRefCategory,
    label: string,
    placeholder: string,
    fieldName: keyof EmployeeInput,
  ) => {
    const items = refDataByCategory[category] ?? [];
    if (items.length > 0) {
      return (
        <NativeSelectField
          label={label}
          error={errors[fieldName]?.message}
          {...register(fieldName)}
        >
          <option value="">Select {label.toLowerCase()}</option>
          {items.map((item) => (
            <option key={item.id} value={item.value}>
              {item.label}
            </option>
          ))}
        </NativeSelectField>
      );
    }
    return (
      <Input
        label={label}
        placeholder={placeholder}
        error={errors[fieldName]?.message}
        {...register(fieldName)}
      />
    );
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

              {/* Company Code — read-only, auto-populated from selected account */}
              <Input
                label="Company Code"
                value={selectedAccountCompanyCode || ''}
                disabled
                hint="Auto-populated from account"
                readOnly
              />

              {!isHrRole &&
                renderOrgField(
                  'employee_department',
                  'Department',
                  'e.g., Engineering, HR, Sales',
                  'department',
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
              {renderOrgField(
                'employee_work_location',
                'Work Location',
                'e.g., New York, Remote',
                'workLocation',
              )}
              {renderOrgField(
                'employee_division',
                'Division',
                'e.g., Operations, Technology',
                'division',
              )}
              {renderOrgField(
                'employee_business_unit',
                'Business Unit',
                'e.g., Retail Banking, Corporate',
                'businessUnit',
              )}
              {renderOrgField('employee_entity', 'Entity', 'e.g., HQ, Subsidiary', 'entity')}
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
