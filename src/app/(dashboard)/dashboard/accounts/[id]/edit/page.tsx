'use client';

import { useState, useEffect, useRef, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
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
  Checkbox,
  AccountCombobox,
  Switch,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui';
import {
  accountsService,
  referenceDataService,
  type ReferenceItem,
  type Account,
} from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { accountEditSchema, type AccountEditInput } from '@/lib/validators';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

export default function EditAccountPage() {
  const params = useParams();
  const accountId = params.id as string;
  const router = useRouter();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();
  const { user } = useAuthStore();
  const { canUpdate } = useModulePermissions('account_management');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const [industryItems, setIndustryItems] = useState<ReferenceItem[]>([]);
  const [infomercialsItems, setInfomercialsItems] = useState<ReferenceItem[]>([]);
  const [accountTypeItems, setAccountTypeItems] = useState<ReferenceItem[]>([]);

  // Deactivation warning dialog state
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false);
  const [deactivateSubAccounts, setDeactivateSubAccounts] = useState<Account[]>([]);
  const [accountName, setAccountName] = useState<string>('');
  // Tracks async sub-account fetch triggered by the isActive Switch toggle.
  // The Switch is disabled for the duration so the user gets clear feedback.
  const [isActiveSwitchLoading, setIsActiveSwitchLoading] = useState(false);

  // Company aliases — multi-tag state
  const [companyAliases, setCompanyAliases] = useState<string[]>([]);
  const [aliasInput, setAliasInput] = useState('');
  const aliasInputRef = useRef<HTMLInputElement>(null);

  const addAlias = () => {
    const trimmed = aliasInput.trim();
    if (!trimmed || companyAliases.includes(trimmed)) return;
    setCompanyAliases((prev) => [...prev, trimmed]);
    setAliasInput('');
    aliasInputRef.current?.focus();
  };

  const removeAlias = (index: number) => {
    setCompanyAliases((prev) => prev.filter((_, i) => i !== index));
  };

  const onAliasKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addAlias();
    } else if (e.key === 'Backspace' && !aliasInput && companyAliases.length > 0) {
      removeAlias(companyAliases.length - 1);
    }
  };

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AccountEditInput>({
    resolver: zodResolver(accountEditSchema),
    mode: 'onTouched',
    defaultValues: {
      billingSameAsMailing: true,
    },
  });

  const billingSameAsMailing = watch('billingSameAsMailing', true);
  const inceptionDate = watch('inceptionDate', '');

  // Fetch account and parent accounts in parallel
  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const accountRes = await accountsService.getById(accountId);
        if (!cancelled) {
          const account = accountRes.data.data;

          // Pre-fill aliases tag state
          setCompanyAliases(account.companyAliases ?? []);

          // Pre-fill form from fetched account data
          setAccountName(account.name ?? '');
          reset({
            name: account.name ?? '',
            companyCode: account.companyCode ?? undefined,
            accountType: (account.accountType as AccountEditInput['accountType']) ?? undefined,
            alias: account.alias ?? undefined,
            industry: (account.industry as AccountEditInput['industry']) ?? undefined,
            inceptionDate: account.inceptionDate ? account.inceptionDate.slice(0, 10) : '',
            terminationDate: account.terminationDate
              ? account.terminationDate.slice(0, 10)
              : undefined,
            tin: account.tin ?? '',
            vatStatus: (account.vatStatus as AccountEditInput['vatStatus']) ?? undefined,
            birExemptionCertRef: account.birExemptionCertRef ?? undefined,
            website: account.website ?? undefined,
            infomercialsFormat: account.infomercialsFormat ?? undefined,
            address: account.address ?? '',
            city: account.city ?? undefined,
            state: account.state ?? undefined,
            zipCode: account.zipCode ?? undefined,
            country: account.country ?? undefined,
            billingSameAsMailing: account.billingSameAsMailing ?? true,
            billingAddress: account.billingAddress ?? undefined,
            billingCity: account.billingCity ?? undefined,
            billingState: account.billingState ?? undefined,
            billingZipCode: account.billingZipCode ?? undefined,
            billingCountry: account.billingCountry ?? undefined,
            parentAccountId: account.parentAccountId ?? undefined,
            isActive: account.isActive ?? true,
          });
        }
        // Fetch reference data dropdowns — non-fatal
        referenceDataService
          .getByCategory('industry')
          .then((res) => {
            if (!cancelled) setIndustryItems(res.data.data.filter((i) => i.isActive));
          })
          .catch(() => {});

        referenceDataService
          .getByCategory('infomercials_format')
          .then((res) => {
            if (!cancelled) setInfomercialsItems(res.data.data.filter((i) => i.isActive));
          })
          .catch(() => {});

        referenceDataService
          .getByCategory('account_type')
          .then((res) => {
            if (!cancelled) setAccountTypeItems(res.data.data.filter((i) => i.isActive));
          })
          .catch(() => {});
      } catch (err) {
        if (!cancelled) {
          setLoadError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [accountId, reset]);

  const onSubmit = async (data: AccountEditInput) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      await accountsService.update(accountId, {
        name: data.name ?? '',
        companyCode: data.companyCode || undefined,
        accountType: data.accountType || undefined,
        alias: data.alias || undefined,
        companyAliases: companyAliases,
        industry: data.industry || undefined,
        inceptionDate: data.inceptionDate || undefined,
        terminationDate: data.terminationDate || undefined,
        tin: data.tin || undefined,
        vatStatus: data.vatStatus || undefined,
        birExemptionCertRef: data.birExemptionCertRef || undefined,
        infomercialsFormat: data.infomercialsFormat || undefined,
        address: data.address,
        city: data.city || undefined,
        state: data.state || undefined,
        zipCode: data.zipCode || undefined,
        country: data.country || undefined,
        website: data.website || undefined,
        billingSameAsMailing: data.billingSameAsMailing ?? true,
        billingAddress: data.billingAddress || undefined,
        billingCity: data.billingCity || undefined,
        billingState: data.billingState || undefined,
        billingZipCode: data.billingZipCode || undefined,
        billingCountry: data.billingCountry || undefined,
        parentAccountId: data.parentAccountId || null, // null clears the parent
        isActive: data.isActive,
      });

      addToast({
        type: 'success',
        title: 'Account updated',
        message: 'Account details have been saved successfully.',
      });

      router.push(`/dashboard/accounts/${accountId}`);
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const isActiveValue = watch('isActive');

  useEffect(() => {
    if (!user) return;
    if (!canUpdate) router.replace('/dashboard/accounts');
  }, [user, canUpdate, router]);

  if (!user || !canUpdate) return null;

  // Intercept isActive toggle: if deactivating, show warning dialog first
  const handleIsActiveChange = async (checked: boolean) => {
    if (!checked && isActiveValue === true) {
      // Disable the Switch for the duration of the fetch so the user sees
      // that something is happening on slow connections (MINOR #5).
      setIsActiveSwitchLoading(true);
      let subs: Account[] = [];
      try {
        const res = await accountsService.getSubAccounts(accountId);
        subs = res.data.data;
      } catch {
        addToast({
          type: 'error',
          title: 'Unable to verify sub-accounts',
          message: 'Could not confirm whether this account has sub-accounts. Please try again.',
        });
        return; // Abort — do NOT show deactivation dialog. finally still runs to clear loading.
      } finally {
        setIsActiveSwitchLoading(false);
      }
      setDeactivateSubAccounts(subs);
      setShowDeactivateDialog(true);
    } else {
      setValue('isActive', checked, { shouldValidate: true });
    }
  };

  const confirmDeactivate = () => {
    setValue('isActive', false, { shouldValidate: true });
    setShowDeactivateDialog(false);
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-48 animate-pulse rounded-2xl bg-secondary-100" />
        ))}
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{loadError}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Edit Account"
        description="Update account information"
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: watch('name') || 'Account', href: `/dashboard/accounts/${accountId}` },
          { label: 'Edit' },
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
                  setValue('parentAccountId', id || undefined, { shouldValidate: true })
                }
                excludeId={accountId}
                label="Parent Account"
              />

              <Input
                label="Company Name"
                placeholder="Jollibee Foods Corporation"
                required
                error={errors.name?.message}
                {...register('name')}
              />

              {/* Company Aliases — tag input */}
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Company Aliases
                </label>
                <div
                  className="flex min-h-[48px] cursor-text flex-wrap items-center gap-1.5 rounded-xl border-2 border-secondary-200 bg-white px-4 py-3.5 transition-all duration-200 focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/10 hover:border-secondary-300"
                  onClick={() => aliasInputRef.current?.focus()}
                >
                  {companyAliases.map((name, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-lg border-2 border-primary-200 bg-primary-50 px-2 py-0.5 text-sm font-medium text-primary-700"
                    >
                      {name}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeAlias(i);
                        }}
                        className="rounded-full text-primary-400 transition-colors hover:text-primary-700"
                        aria-label={`Remove "${name}"`}
                      >
                        <X size={12} strokeWidth={2.5} />
                      </button>
                    </span>
                  ))}
                  <input
                    ref={aliasInputRef}
                    type="text"
                    value={aliasInput}
                    onChange={(e) => setAliasInput(e.target.value)}
                    onKeyDown={onAliasKeyDown}
                    placeholder={
                      companyAliases.length === 0 ? 'e.g. JFC, Jollibee' : 'Add another…'
                    }
                    className="min-w-[140px] flex-1 border-0 bg-transparent text-sm text-secondary-900 outline-none ring-0 placeholder:text-secondary-400 focus:outline-none focus:ring-0"
                  />
                </div>
                <p className="mt-1 text-xs text-secondary-500">
                  Press{' '}
                  <kbd className="rounded border-2 border-secondary-200 bg-secondary-50 px-1 py-0.5 font-mono text-xs">
                    Enter
                  </kbd>{' '}
                  or{' '}
                  <button
                    type="button"
                    onClick={addAlias}
                    disabled={!aliasInput.trim()}
                    className="inline-flex items-center gap-0.5 font-medium text-primary-600 transition-colors hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus size={11} strokeWidth={2.5} />
                    Add
                  </button>{' '}
                  to add. Backspace removes the last one.
                </p>
              </div>

              <Input
                label="Company Code"
                placeholder="JFC-001"
                maxLength={20}
                error={errors.companyCode?.message}
                {...register('companyCode')}
              />
              <NativeSelectField
                label="Account Type"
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
                  : [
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
                label="Inception Date"
                type="date"
                max={new Date().toISOString().split('T')[0]}
                required
                error={errors.inceptionDate?.message}
                {...register('inceptionDate')}
              />
              <Input
                label="Termination Date"
                type="date"
                min={inceptionDate || undefined}
                {...register('terminationDate')}
              />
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

              {/* Account Status */}
              <div className="md:col-span-2">
                <div className="flex items-start gap-3 rounded-xl border-2 border-secondary-200 bg-secondary-50/40 p-4">
                  <Switch
                    id="isActive"
                    checked={isActiveValue ?? true}
                    onCheckedChange={(checked) => void handleIsActiveChange(checked)}
                    disabled={isActiveSwitchLoading}
                  />
                  <div className="flex flex-col gap-0.5">
                    <label
                      htmlFor="isActive"
                      className="cursor-pointer text-sm font-medium text-secondary-900"
                    >
                      Active
                    </label>
                    <p className="text-xs text-secondary-500">
                      Deactivating will also deactivate all associated contacts (POCs).
                    </p>
                  </div>
                </div>
              </div>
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
              <NativeSelectField label="Country" {...register('country')}>
                <option value="">Select country</option>
                <option value="ph">Philippines</option>
                <option value="us">United States</option>
                <option value="sg">Singapore</option>
                <option value="jp">Japan</option>
              </NativeSelectField>
            </div>
          </CardContent>
        </Card>

        {/* Billing Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Billing Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Tax ID / TIN"
                placeholder="XXX-XXX-XXX-XXX"
                error={errors.tin?.message}
                {...register('tin')}
              />
              <NativeSelectField
                label="VAT Status"
                error={errors.vatStatus?.message}
                {...register('vatStatus')}
              >
                <option value="">Select VAT status</option>
                <option value="vat_registered">VAT Registered</option>
                <option value="non_vat">Non-VAT Registered</option>
                <option value="vat_exempt">VAT-Exempt</option>
                <option value="zero_rated">Zero-Rated</option>
              </NativeSelectField>
              <Input
                label="BIR Exemption Certificate Ref"
                placeholder="BIR-2026-XXXX"
                {...register('birExemptionCertRef')}
              />
              <div className="md:col-span-2">
                <Checkbox
                  checked={billingSameAsMailing}
                  onCheckedChange={(checked) => setValue('billingSameAsMailing', checked === true)}
                  label="Billing address is same as company address"
                />
              </div>
              {!billingSameAsMailing && (
                <>
                  <div className="md:col-span-2">
                    <Input
                      label="Billing Address"
                      placeholder="456 Ortigas Ave, Unit 200"
                      {...register('billingAddress')}
                    />
                  </div>
                  <Input label="Billing City" placeholder="Pasig" {...register('billingCity')} />
                  <Input
                    label="Billing Province / Region"
                    placeholder="Metro Manila"
                    {...register('billingState')}
                  />
                  <Input
                    label="Billing ZIP Code"
                    placeholder="1600"
                    {...register('billingZipCode')}
                  />
                  <NativeSelectField label="Billing Country" {...register('billingCountry')}>
                    <option value="">Select country</option>
                    <option value="ph">Philippines</option>
                    <option value="us">United States</option>
                    <option value="sg">Singapore</option>
                    <option value="jp">Japan</option>
                  </NativeSelectField>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href={`/dashboard/accounts/${accountId}`}>Cancel</Link>
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText="Saving...">
            Save Changes
          </Button>
        </div>
      </form>

      {/* Deactivation Warning Dialog */}
      <Dialog open={showDeactivateDialog} onOpenChange={setShowDeactivateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deactivate {accountName || 'Account'}?</DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-2">
                {deactivateSubAccounts.length > 0 && (
                  <div className="rounded-xl border-2 border-warning-200 bg-warning-50 p-3">
                    <p className="text-warning-800 mb-1 text-sm font-medium">
                      This account has {deactivateSubAccounts.length} sub-account(s):
                    </p>
                    <ul className="list-inside list-disc space-y-0.5 text-sm text-warning-700">
                      {deactivateSubAccounts.map((sub) => (
                        <li key={sub.id}>{sub.name}</li>
                      ))}
                    </ul>
                    <p className="mt-2 text-xs text-warning-600">
                      Sub-accounts will remain active but will no longer be associated with an
                      active parent account.
                    </p>
                  </div>
                )}
                <p className="text-sm text-secondary-700">
                  All associated contacts (POCs) will be deactivated.
                </p>
                <p className="text-sm text-secondary-500">
                  You can reactivate this account at any time by turning the Active toggle back on.
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="danger" onClick={confirmDeactivate}>
              Deactivate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
