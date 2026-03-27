'use client';

import { useState, useEffect, useRef, KeyboardEvent, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Plus } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  PageHeader,
  NativeSelectField,
  AccountCombobox,
} from '@/components/ui';
import { accountsService, referenceDataService, type ReferenceItem } from '@/lib/services';
import { getErrorMessage, isForbiddenError } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { accountSchema, type AccountInput } from '@/lib/validators';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

/** Generate a company code from a company name (lowercase, hyphenated, max 30 chars). */
function generateCompanyCode(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // strip special chars
    .replace(/\s+/g, '-') // spaces → hyphens
    .replace(/-+/g, '-') // collapse multiple hyphens
    .replace(/^-|-$/g, '') // trim leading/trailing hyphens
    .slice(0, 20);
}

function NewAccountForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedParentId = searchParams.get('parentAccountId');
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();
  const { user } = useAuthStore();
  const { canCreate } = useModulePermissions('account_management');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [industryItems, setIndustryItems] = useState<ReferenceItem[]>([]);
  const [infomercialsItems, setInfomercialsItems] = useState<ReferenceItem[]>([]);
  const [accountTypeItems, setAccountTypeItems] = useState<ReferenceItem[]>([]);

  // Company code uniqueness check
  const [isCodeUnique, setIsCodeUnique] = useState<boolean | null>(null); // null = not checked
  const [duplicateAccountName, setDuplicateAccountName] = useState<string | null>(null);
  const [isCheckingCode, setIsCheckingCode] = useState(false);
  const codeManuallyEdited = useRef(false);
  const codeCheckAbortRef = useRef<AbortController | null>(null);

  // Company Name Alias — multi-tag state
  const [companyNameAliases, setCompanyNameAliases] = useState<string[]>([]);
  const [companyNameAliasInput, setCompanyNameAliasInput] = useState('');
  const companyNameAliasInputRef = useRef<HTMLInputElement>(null);

  const addCompanyNameAlias = () => {
    const trimmed = companyNameAliasInput.trim();
    if (!trimmed || companyNameAliases.includes(trimmed)) return;
    setCompanyNameAliases((prev) => [...prev, trimmed]);
    setCompanyNameAliasInput('');
    companyNameAliasInputRef.current?.focus();
  };

  const removeCompanyNameAlias = (index: number) => {
    setCompanyNameAliases((prev) => prev.filter((_, i) => i !== index));
  };

  const onCompanyNameAliasKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCompanyNameAlias();
    } else if (e.key === 'Backspace' && !companyNameAliasInput && companyNameAliases.length > 0) {
      removeCompanyNameAlias(companyNameAliases.length - 1);
    }
  };

  useEffect(() => {
    referenceDataService
      .getByCategory('industry')
      .then((res) => setIndustryItems(res.data.data.filter((i) => i.isActive)))
      .catch(() => {});

    referenceDataService
      .getByCategory('infomercials_format')
      .then((res) => setInfomercialsItems(res.data.data.filter((i) => i.isActive)))
      .catch(() => {});

    referenceDataService
      .getByCategory('account_type')
      .then((res) => setAccountTypeItems(res.data.data.filter((i) => i.isActive)))
      .catch(() => {});
  }, [preselectedParentId]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AccountInput>({
    resolver: zodResolver(accountSchema),
    mode: 'onTouched',
    defaultValues: {
      parentAccountId: preselectedParentId || '',
    },
  });

  const watchedName = watch('name');
  const watchedCompanyCode = watch('companyCode');

  // Auto-fill company code from company name (stops once user manually edits the field)
  useEffect(() => {
    if (codeManuallyEdited.current) return;
    if (!watchedName) return;
    const suggested = generateCompanyCode(watchedName);
    if (suggested) {
      setValue('companyCode', suggested, { shouldValidate: true });
    }
  }, [watchedName, setValue]);

  // Debounced uniqueness check for company code (dedicated endpoint + AbortController)
  useEffect(() => {
    // Cancel any in-flight request
    codeCheckAbortRef.current?.abort();

    if (!watchedCompanyCode || watchedCompanyCode.length < 2) {
      setIsCodeUnique(null);
      setDuplicateAccountName(null);
      setIsCheckingCode(false);
      return;
    }

    setIsCheckingCode(true);
    const abortController = new AbortController();
    codeCheckAbortRef.current = abortController;

    const timer = setTimeout(() => {
      void (async () => {
        try {
          const res = await accountsService.checkCompanyCode(
            watchedCompanyCode,
            undefined,
            abortController.signal,
          );
          // Only update state if this request wasn't aborted
          if (!abortController.signal.aborted) {
            setIsCodeUnique(res.data.available);
            setDuplicateAccountName(res.data.existingAccountName ?? null);
          }
        } catch (err) {
          // Ignore aborted requests; for other errors, don't block the user
          if (!abortController.signal.aborted) {
            setIsCodeUnique(null);
            setDuplicateAccountName(null);
          }
        } finally {
          if (!abortController.signal.aborted) {
            setIsCheckingCode(false);
          }
        }
      })();
    }, 400);

    return () => {
      clearTimeout(timer);
      abortController.abort();
    };
  }, [watchedCompanyCode]);

  const onSubmit = async (data: AccountInput) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      await accountsService.create({
        name: data.name ?? '',
        companyCode: data.companyCode,
        accountType: data.accountType,
        alias: data.alias || undefined,
        companyAliases: companyNameAliases.length > 0 ? companyNameAliases : [],
        industry: data.industry || undefined,
        inceptionDate: data.inceptionDate || undefined,
        terminationDate: data.terminationDate || undefined,
        logoUrl: null,
        brandColor: null,
        infomercialsFormat: data.infomercialsFormat || undefined,
        address: data.address,
        city: data.city || undefined,
        state: data.state || undefined,
        zipCode: data.zipCode || undefined,
        country: data.country || 'ph',
        website: data.website || undefined,
        managerId: undefined,
        parentAccountId: data.parentAccountId || undefined,
      });

      addToast({
        type: 'success',
        title: 'Account created',
        message: 'The new account has been created successfully.',
      });

      // Issue 1: Use the Zod-validated form value (guaranteed UUID by zodResolver)
      // instead of the raw URL query param to prevent intra-app path traversal.
      router.push(
        data.parentAccountId
          ? `/dashboard/accounts/${data.parentAccountId}`
          : '/dashboard/accounts',
      );
    } catch (err) {
      setApiError(
        isForbiddenError(err)
          ? "You don't have permission to create accounts. Contact your administrator if you believe this is incorrect."
          : getErrorMessage(err),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resolve the display name for the preselected parent so the breadcrumb
  // can show the actual account name instead of the static "Parent Account" fallback.
  const [preselectedParentName, setPreselectedParentName] = useState<string | undefined>(undefined);
  useEffect(() => {
    if (!preselectedParentId) {
      setPreselectedParentName(undefined);
      return;
    }
    let cancelled = false;
    accountsService
      .getById(preselectedParentId)
      .then((res) => {
        if (!cancelled) setPreselectedParentName(res.data.data.name);
      })
      .catch(() => {
        if (!cancelled) setPreselectedParentName(undefined);
      });
    return () => {
      cancelled = true;
    };
  }, [preselectedParentId]);

  useEffect(() => {
    if (!user) return;
    if (!canCreate) router.replace('/dashboard/accounts');
  }, [user, canCreate, router]);

  if (!user || !canCreate) return null;

  return (
    <div className="max-w-3xl">
      <PageHeader
        title={preselectedParentId ? 'Add Sub-Account' : 'Add Account'}
        description={
          preselectedParentId
            ? 'Create a new sub-account under the parent'
            : 'Register a new company account'
        }
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          ...(preselectedParentId
            ? [
                {
                  label: preselectedParentName ?? 'Parent Account',
                  href: `/dashboard/accounts/${preselectedParentId}`,
                },
              ]
            : []),
          { label: preselectedParentId ? 'Add Sub-Account' : 'Add Account' },
        ]}
      />

      {apiError && (
        <div className="mb-6 rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{apiError}</p>
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit(onSubmit, onValidationError)} noValidate>
        {/* Company Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <AccountCombobox
                value={watch('parentAccountId') || null}
                onValueChange={(id) =>
                  setValue('parentAccountId', id || '', { shouldValidate: true })
                }
                label="Parent Account"
              />

              <Input
                label="Company Name"
                placeholder="Jollibee Foods Corporation"
                required
                error={errors.name?.message}
                {...register('name')}
              />

              <div className="flex flex-col">
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Company Name Alias
                </label>
                <div
                  className="flex min-h-[48px] cursor-text flex-wrap items-center gap-1.5 rounded-xl border-2 border-secondary-200 bg-white px-4 py-3.5 transition-all duration-200 focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/10 hover:border-secondary-300"
                  onClick={() => companyNameAliasInputRef.current?.focus()}
                >
                  {companyNameAliases.map((name, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-lg border-2 border-primary-200 bg-primary-50 px-2 py-0.5 text-sm font-medium text-primary-700"
                    >
                      {name}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeCompanyNameAlias(i);
                        }}
                        className="rounded-full text-primary-400 transition-colors hover:text-primary-700"
                        aria-label={`Remove "${name}"`}
                      >
                        <X size={12} strokeWidth={2.5} />
                      </button>
                    </span>
                  ))}
                  <input
                    ref={companyNameAliasInputRef}
                    type="text"
                    value={companyNameAliasInput}
                    onChange={(e) => setCompanyNameAliasInput(e.target.value)}
                    onKeyDown={onCompanyNameAliasKeyDown}
                    placeholder={
                      companyNameAliases.length === 0 ? 'e.g. JFC, Jollibee' : 'Add another…'
                    }
                    className="min-w-[140px] flex-1 border-0 bg-transparent text-sm text-ranger outline-none ring-0 placeholder:text-secondary-400 focus:outline-none focus:ring-0 focus-visible:ring-0"
                  />
                </div>
                <p className="text-xs text-secondary-500">
                  Press{' '}
                  <kbd className="rounded border-2 border-secondary-200 bg-secondary-50 px-1 py-0.5 font-mono text-xs">
                    Enter
                  </kbd>{' '}
                  or{' '}
                  <button
                    type="button"
                    onClick={addCompanyNameAlias}
                    disabled={!companyNameAliasInput.trim()}
                    className="inline-flex items-center gap-0.5 font-medium text-primary-600 transition-colors hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus size={11} strokeWidth={2.5} />
                    Add
                  </button>{' '}
                  to add a name. Backspace removes the last one.
                </p>
              </div>

              <div>
                <Input
                  label="Company Code"
                  placeholder="jollibee-foods-corp"
                  required
                  maxLength={20}
                  error={errors.companyCode?.message}
                  hint={
                    isCheckingCode
                      ? 'Checking availability...'
                      : isCodeUnique === true
                        ? '✓ Available'
                        : !errors.companyCode?.message
                          ? 'Auto-generated from company name — you can edit it'
                          : undefined
                  }
                  {...register('companyCode', {
                    onChange: () => {
                      codeManuallyEdited.current = true;
                    },
                  })}
                />
                {isCodeUnique === false && !errors.companyCode?.message && (
                  <p className="mt-2 flex items-start gap-1.5 text-sm text-amber-600">
                    <svg
                      className="mt-0.5 h-4 w-4 flex-shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                      />
                    </svg>
                    <span>
                      This company code is already used by <strong>{duplicateAccountName}</strong>.
                      You can still submit, but consider using a unique code to avoid confusion.
                    </span>
                  </p>
                )}
              </div>
              <NativeSelectField
                label="Account Type"
                required
                error={errors.accountType?.message}
                {...register('accountType')}
              >
                <option value="">Select account type</option>
                {accountTypeItems.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </NativeSelectField>
              <NativeSelectField
                label="Industry"
                error={errors.industry?.message}
                {...register('industry')}
              >
                <option value="">Select industry</option>
                {industryItems.length > 0
                  ? industryItems.map((item) => (
                      <option key={item.id} value={item.value}>
                        {item.label}
                      </option>
                    ))
                  : /* fallback while reference data loads */ [
                      { value: 'technology', label: 'Technology' },
                      { value: 'healthcare', label: 'Healthcare' },
                      { value: 'finance', label: 'Finance & Banking' },
                      { value: 'manufacturing', label: 'Manufacturing' },
                      { value: 'retail', label: 'Retail' },
                      { value: 'education', label: 'Education' },
                      { value: 'government', label: 'Government' },
                      { value: 'nonprofit', label: 'Non-Profit' },
                      { value: 'other', label: 'Other' },
                    ].map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
              </NativeSelectField>
              <Input
                label="Start Date"
                type="date"
                max={new Date().toISOString().split('T')[0]}
                required
                error={errors.inceptionDate?.message}
                {...register('inceptionDate')}
              />

              {/* Alias / Program Branding — free text */}
              <Input
                label="Alias / Program Branding"
                placeholder="Programang Kalusugan"
                {...register('alias')}
              />

              <Input
                label="Website"
                type="url"
                placeholder="https://kompanya.com.ph"
                {...register('website')}
              />
              <NativeSelectField
                label="Infomercials Format"
                error={errors.infomercialsFormat?.message}
                {...register('infomercialsFormat')}
              >
                <option value="">Select format</option>
                {infomercialsItems.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </NativeSelectField>
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Company Address</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <Input
                  label="Street Address"
                  placeholder="123 Shaw Blvd, Unit 100"
                  required
                  error={errors.address?.message}
                  {...register('address')}
                />
              </div>
              <Input label="City" placeholder="Mandaluyong" {...register('city')} />
              <Input label="Province / Region" placeholder="Metro Manila" {...register('state')} />
              <Input label="ZIP Code" placeholder="1550" {...register('zipCode')} />
              <Input label="Country" value="Philippines" disabled readOnly />
              <input type="hidden" value="ph" {...register('country')} />
            </div>
          </CardContent>
        </Card>

        {/* Billing info (TIN, VAT, BIR, billing address) is managed via
            the Billing tab on the account detail page after creation. */}

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          {/* Issue 5: Cancel returns to the parent account page when arriving
              via ?parentAccountId= so back-navigation is consistent with the
              post-submit redirect. */}
          <Button variant="outline" asChild>
            <Link
              href={
                preselectedParentId
                  ? `/dashboard/accounts/${preselectedParentId}`
                  : '/dashboard/accounts'
              }
            >
              Cancel
            </Link>
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText="Creating...">
            Create Account
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function NewAccountPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl space-y-6">
          <div className="h-8 w-64 animate-pulse rounded-xl bg-secondary-200" />
          <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
        </div>
      }
    >
      <NewAccountForm />
    </Suspense>
  );
}
