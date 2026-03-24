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
import {
  employeesService,
  accountsService,
  referenceDataService,
  customFieldsService,
} from '@/lib/services';
import type { Account } from '@/lib/services/accounts';
import type { ReferenceItem } from '@/lib/services/reference-data';
import type { CustomFieldDefinition } from '@/lib/services/custom-fields';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useAuthStore } from '@/stores/auth-store';
import { employeeSchema, type EmployeeInput } from '@/lib/validators';

/** Maps custom field fieldKeys to native employee DTO properties */
const MAPPED_FIELD_KEYS: Record<string, keyof EmployeeInput> = {
  department: 'department',
  division: 'division',
  work_location: 'workLocation',
  business_unit: 'businessUnit',
  entity: 'entity',
};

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
  const [customFieldDefs, setCustomFieldDefs] = useState<CustomFieldDefinition[]>([]);
  const [refDataByFieldKey, setRefDataByFieldKey] = useState<Record<string, ReferenceItem[]>>({});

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
      setRefDataByFieldKey({});
      return;
    }
    const matched = accounts.find((a) => a.id === watchedAccountId);
    setSelectedAccountCompanyCode(matched?.companyCode ?? null);
  }, [watchedAccountId, accounts]);

  // Fetch custom field definitions + select options whenever the account changes
  useEffect(() => {
    if (!watchedAccountId) {
      setCustomFieldDefs([]);
      setRefDataByFieldKey({});
      return;
    }
    let cancelled = false;
    const fetchCustomFields = async () => {
      try {
        // 1. Fetch field definitions (active only for forms)
        const defsRes = await customFieldsService.getByAccount(watchedAccountId, 'employee');
        if (cancelled) return;
        const defs = defsRes.data;
        setCustomFieldDefs(defs);

        // 2. Fetch select options for select-type fields
        const selectDefs = defs.filter((d) => d.fieldType === 'select');
        if (selectDefs.length > 0) {
          const results = await Promise.all(
            selectDefs.map((d) =>
              referenceDataService
                .getByCategory(`employee_${d.fieldKey}`, watchedAccountId)
                .then((res) => ({ fieldKey: d.fieldKey, items: res.data.data })),
            ),
          );
          if (!cancelled) {
            const map: Record<string, ReferenceItem[]> = {};
            for (const { fieldKey, items } of results) {
              map[fieldKey] = items;
            }
            setRefDataByFieldKey(map);
          }
        }
      } catch {
        // fallback: keep all fields as free-text
      }
    };
    void fetchCustomFields();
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
        customFields: data.customFields || undefined,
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

  /** Render a custom field — mapped fields use native form keys, dynamic fields use customFields.{key} */
  const renderCustomField = (def: CustomFieldDefinition) => {
    const mappedKey = MAPPED_FIELD_KEYS[def.fieldKey];
    // For mapped fields, use the known EmployeeInput key; for dynamic fields, use the dotted path
    const formKey = (mappedKey ?? `customFields.${def.fieldKey}`) as keyof EmployeeInput;
    const errorMsg = mappedKey ? (errors[mappedKey]?.message as string | undefined) : undefined;

    if (def.fieldType === 'select') {
      const items = refDataByFieldKey[def.fieldKey] ?? [];
      if (items.length > 0) {
        return (
          <NativeSelectField key={def.id} label={def.label} error={errorMsg} {...register(formKey)}>
            <option value="">Select {def.label.toLowerCase()}</option>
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
          key={def.id}
          label={def.label}
          placeholder={`Enter ${def.label.toLowerCase()}`}
          error={errorMsg}
          {...register(formKey)}
        />
      );
    }

    return (
      <Input
        key={def.id}
        label={def.label}
        placeholder={`Enter ${def.label.toLowerCase()}`}
        error={errorMsg}
        {...register(formKey)}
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
              {/* Dynamic custom fields from field definitions */}
              {customFieldDefs.map((def) => {
                // HR role: skip department field
                if (isHrRole && def.fieldKey === 'department') return null;
                return renderCustomField(def);
              })}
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
