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
import { useModulePermissions } from '@/hooks/usePermission';
import { employeeSchema, type EmployeeInput } from '@/lib/validators';

/** Maps custom field fieldKeys to native employee DTO properties */
const MAPPED_FIELD_KEYS: Record<string, keyof EmployeeInput> = {
  department: 'department',
  division: 'division',
  work_location: 'workLocation',
  business_unit: 'businessUnit',
  entity: 'entity',
};

export default function EditEmployeePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();
  const { user } = useAuthStore();
  const isHrPoc = user?.isHrPoc === true;
  const { canUpdate } = useModulePermissions('account_management');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [selectedAccountCompanyCode, setSelectedAccountCompanyCode] = useState<string | null>(null);
  const [customFieldDefs, setCustomFieldDefs] = useState<CustomFieldDefinition[]>([]);
  const [refDataByFieldKey, setRefDataByFieldKey] = useState<Record<string, ReferenceItem[]>>({});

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
  const watchedAccountId = watch('accountId');

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        const empRes = await employeesService.getById(id);
        // HR POC users see a simplified form — no account selector or custom fields,
        // so skip the accounts list fetch to avoid unnecessary API calls + 403s.
        const accountList = isHrPoc
          ? []
          : await accountsService.list({ limit: 100 }).then((r) => r.data.data);
        if (!cancelled) {
          const emp = empRes.data.data;
          setAccounts(accountList);

          // Derive companyCode from the loaded employee's account
          const linkedAccount = accountList.find((a) => a.id === emp.accountId);
          setSelectedAccountCompanyCode(emp.companyCode ?? linkedAccount?.companyCode ?? null);

          reset({
            firstName: emp.firstName,
            lastName: emp.lastName,
            email: emp.email,
            phone: emp.phone ?? '',
            employeeId: emp.employeeNumber,
            department: emp.department ?? '',
            accountId: emp.accountId,
            gender: emp.gender ?? '',
            dateOfBirth: emp.dateOfBirth ?? '',
            jobTitle: emp.position ?? '',
            hireDate: emp.hireDate ?? '',
            workLocation: emp.officeLocation ?? '',
            division: emp.division ?? '',
            businessUnit: emp.businessUnit ?? '',
            entity: emp.entity ?? '',
            customFields: emp.customFields ?? {},
            status: emp.status ?? undefined,
            separationDate: emp.separationDate ?? '',
            terminatedDate: emp.terminatedDate ?? '',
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
  }, [id, reset, isHrPoc]);

  // Update companyCode display when user changes the account selection
  useEffect(() => {
    if (!watchedAccountId || accounts.length === 0) return;
    const matched = accounts.find((a) => a.id === watchedAccountId);
    if (matched) setSelectedAccountCompanyCode(matched.companyCode);
  }, [watchedAccountId, accounts]);

  // Fetch custom field definitions + select options whenever account changes
  // HR POC sees a simplified form — skip this fetch entirely.
  useEffect(() => {
    if (isHrPoc || !watchedAccountId) {
      setCustomFieldDefs([]);
      setRefDataByFieldKey({});
      return;
    }
    let cancelled = false;
    const fetchCustomFields = async () => {
      try {
        const defsRes = await customFieldsService.getByAccount(watchedAccountId, 'employee');
        if (cancelled) return;
        // Backend TransformInterceptor wraps responses in { data: ... } but the
        // service generic types it as T directly. Defensive unwrap handles both shapes.
        const raw = defsRes.data as CustomFieldDefinition[] | { data: CustomFieldDefinition[] };
        const defs: CustomFieldDefinition[] = Array.isArray(raw) ? raw : (raw.data ?? []);
        setCustomFieldDefs(defs);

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
        // fallback
      }
    };
    void fetchCustomFields();
    return () => {
      cancelled = true;
    };
  }, [watchedAccountId, isHrPoc]);

  const onSubmit = async (data: EmployeeInput) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      await employeesService.update(id, {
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
        hireDate: data.hireDate || undefined,
        officeLocation: data.workLocation || undefined,
        division: data.division || undefined,
        businessUnit: data.businessUnit || undefined,
        entity: data.entity || undefined,
        status: data.status || undefined,
        separationDate: data.separationDate || undefined,
        terminatedDate: data.terminatedDate || undefined,
        // companyCode is intentionally omitted — backend auto-refreshes when accountId changes
        customFields: data.customFields || undefined,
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

  /** Render a custom field — mapped fields use native form keys, dynamic fields use customFields.{key} */
  const renderCustomField = (def: CustomFieldDefinition) => {
    const mappedKey = MAPPED_FIELD_KEYS[def.fieldKey];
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
        {/* Personal Information — admin users only */}
        {!isHrPoc && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  label="Phone"
                  type="tel"
                  placeholder="(555) 123-4567"
                  {...register('phone')}
                />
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
        )}

        {/* Core employee fields — shared by both POC and admin views */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{isHrPoc ? 'Employee Details' : 'Employment Information'}</CardTitle>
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
              {/* Admin-only employment fields */}
              {!isHrPoc && (
                <>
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
                  <Input
                    label="Company Code"
                    value={selectedAccountCompanyCode || ''}
                    disabled
                    hint="Auto-populated from account"
                    readOnly
                  />
                  <Input
                    label="Job Title"
                    placeholder="e.g., Software Engineer"
                    {...register('jobTitle')}
                  />
                </>
              )}
              <Input
                label="Hire Date"
                type="date"
                required
                error={errors.hireDate?.message}
                {...register('hireDate')}
              />
              <Input
                label="Terminated Date"
                type="date"
                error={errors.terminatedDate?.message}
                {...register('terminatedDate')}
              />
              {/* Dynamic custom fields — admin only */}
              {!isHrPoc && customFieldDefs.map((def) => renderCustomField(def))}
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
          {canUpdate && (
            <Button type="submit" isLoading={isSubmitting} loadingText="Saving...">
              Save Changes
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
