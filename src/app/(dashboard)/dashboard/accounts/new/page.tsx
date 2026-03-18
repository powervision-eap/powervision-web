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
  Checkbox,
} from '@/components/ui';
import {
  accountsService,
  referenceDataService,
  type ReferenceItem,
  type Account,
} from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { accountSchema, type AccountInput } from '@/lib/validators';

function NewAccountForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedParentId = searchParams.get('parentAccountId');
  const { addToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [industryItems, setIndustryItems] = useState<ReferenceItem[]>([]);
  const [infomercialsItems, setInfomercialsItems] = useState<ReferenceItem[]>([]);
  const [accountTypeItems, setAccountTypeItems] = useState<ReferenceItem[]>([]);
  const [parentAccounts, setParentAccounts] = useState<Account[]>([]);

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

    accountsService
      .list({ page: 1, limit: 200 })
      .then((res) => {
        // Only show accounts without a parent as potential parents (no sub-sub-accounts)
        setParentAccounts(res.data.data.filter((a) => !a.parentAccountId));
      })
      .catch(() => {});

    // Issue 2: When a pre-selected parent is set (arriving via ?parentAccountId=),
    // fetch that specific account directly so it always appears in the dropdown —
    // even if it falls beyond the 200-account page that list() returns.
    // Guard with a UUID check first — getById interpolates the value directly into
    // the URL path, so a crafted param like "../../users" would hit an unintended endpoint.
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (preselectedParentId && UUID_RE.test(preselectedParentId)) {
      accountsService
        .getById(preselectedParentId)
        .then((res) => {
          const fetched = res.data.data;
          // Only add it if it's a valid root account (no parent of its own)
          if (!fetched.parentAccountId) {
            setParentAccounts((prev) => {
              const already = prev.some((a) => a.id === fetched.id);
              return already ? prev : [fetched, ...prev];
            });
          }
        })
        .catch(() => {});
    }
  }, [preselectedParentId]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<AccountInput>({
    resolver: zodResolver(accountSchema),
    mode: 'onChange',
    defaultValues: {
      billingSameAsMailing: true,
      inceptionDate: new Date().toISOString().split('T')[0],
      parentAccountId: preselectedParentId || '',
    },
  });

  // Issue 8: Use a ref flag so the pre-selection setValue only runs once — not on
  // every subsequent parentAccounts array reference change.
  // shouldValidate: true triggers the Zod resolver so isValid becomes true immediately
  // (with mode:'onChange', programmatic setValue alone does not run validation).
  const parentApplied = useRef(false);
  useEffect(() => {
    if (preselectedParentId && parentAccounts.length > 0 && !parentApplied.current) {
      setValue('parentAccountId', preselectedParentId, { shouldValidate: true });
      parentApplied.current = true;
    }
  }, [parentAccounts, preselectedParentId, setValue]);

  const billingSameAsMailing = watch('billingSameAsMailing', true);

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
        tin: data.tin || undefined,
        vatStatus: data.vatStatus || undefined,
        birExemptionCertRef: data.birExemptionCertRef || undefined,
        logoUrl: null,
        brandColor: null,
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
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Issue 6: Resolve the actual name from the loaded parent accounts list so the
  // breadcrumb shows e.g. "Jollibee Foods Corporation" instead of "Parent Account".
  const preselectedParentName = parentAccounts.find((a) => a.id === preselectedParentId)?.name;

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

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Company Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <NativeSelectField label="Parent Account" {...register('parentAccountId')}>
                <option value="">None (Main Account)</option>
                {parentAccounts.map((acct) => (
                  <option key={acct.id} value={acct.id}>
                    {acct.name}
                  </option>
                ))}
              </NativeSelectField>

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

              <Input
                label="Company Code"
                placeholder="JFC-001"
                required
                error={errors.companyCode?.message}
                {...register('companyCode')}
              />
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
            {/* billingContact, billingEmail, paymentTerms, invoiceFrequency removed —
                no backend entity fields or DTO support. Re-add when Account entity
                supports these columns (see backlog). */}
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
                <option value="non_vat">Non-VAT</option>
                <option value="vat_exempt">VAT Exempt</option>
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
          <Button type="submit" disabled={!isValid || isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Account'}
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
