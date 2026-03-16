'use client';

import { useState, useEffect, useRef, KeyboardEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Plus, Lock } from 'lucide-react';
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
import { accountsService, type Account } from '@/lib/services';
import { usersService } from '@/lib/services/users';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { accountSchema, type AccountInput } from '@/lib/validators';
import type { User } from '@/types';

export default function NewAccountPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [parentAccounts, setParentAccounts] = useState<Account[]>([]);

  // HR POC user selector
  const [hrPocUsers, setHrPocUsers] = useState<User[]>([]);
  const [selectedHrPocUserId, setSelectedHrPocUserId] = useState<string>('');
  const [hrPocUserError, setHrPocUserError] = useState<string | null>(null);
  const selectedHrPocUser = hrPocUsers.find((u) => u.id === selectedHrPocUserId) ?? null;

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
    accountsService
      .list({ limit: 200 })
      .then((res) => setParentAccounts(res.data.data ?? []))
      .catch(() => {
        // Non-fatal — parent account selector remains empty
      });

    usersService
      .listHrPocUsers()
      .then((res) => setHrPocUsers(res.data.data ?? []))
      .catch(() => {
        // Non-fatal — HR POC selector will fall back to manual entry
      });
  }, []);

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
    },
  });

  const billingSameAsMailing = watch('billingSameAsMailing', true);
  const inceptionDate = watch('inceptionDate', '');

  const handleHrPocSelect = (userId: string) => {
    setSelectedHrPocUserId(userId);
    if (userId) setHrPocUserError(null);
    const user = hrPocUsers.find((u) => u.id === userId);
    if (user) {
      setValue('contactFirstName', user.firstName, { shouldValidate: true, shouldDirty: true });
      setValue('contactLastName', user.lastName, { shouldValidate: true, shouldDirty: true });
      setValue('contactEmail', user.email, { shouldValidate: true, shouldDirty: true });
    } else {
      // Cleared — reset to empty so user can fill manually
      setValue('contactFirstName', '', { shouldValidate: false });
      setValue('contactLastName', '', { shouldValidate: false });
      setValue('contactEmail', '', { shouldValidate: false });
    }
  };

  const onSubmit = async (data: AccountInput) => {
    if (!selectedHrPocUserId) {
      setHrPocUserError('Please select an HR POC user.');
      return;
    }
    setIsSubmitting(true);
    setApiError(null);

    try {
      const accountRes = await accountsService.create({
        name: data.name ?? '',
        companyCode: data.companyCode || undefined,
        accountType: data.accountType || undefined,
        alias: data.alias || undefined,
        // companyNameAlias: companyNameAliases.join(', ') || undefined, // TODO: wire up once backend field is added
        industry: data.industry || undefined,
        primaryOffice: data.primaryOffice || undefined,
        inceptionDate: data.inceptionDate || undefined,
        terminationDate: data.terminationDate || undefined,
        tin: data.tin,
        vatStatus: data.vatStatus,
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

      // Auto-create the primary HR POC from contact fields
      const newAccountId = accountRes.data.data.id;
      await accountsService.createPoc(newAccountId, {
        firstName: data.contactFirstName,
        lastName: data.contactLastName,
        designation: data.contactDesignation,
        email: data.contactEmail,
        phone: data.contactPhone,
        isActive: true,
      });

      addToast({
        type: 'success',
        title: 'Account created',
        message: 'The new account and primary HR contact have been created successfully.',
      });

      router.push('/dashboard/accounts');
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Add Account"
        description="Register a new company account"
        breadcrumbs={[{ label: 'Accounts', href: '/dashboard/accounts' }, { label: 'Add Account' }]}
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
              <Input
                label="Company Name"
                placeholder="Jollibee Foods Corporation"
                required
                error={errors.name?.message}
                {...register('name')}
              />

              {/* TODO [PV-backlog]: Uncomment once backend Account entity supports a companyNameAliases column.
                  Currently this field collects data that is never sent to the API. */}
              {false && (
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
              )}

              <Input
                label="Company Code"
                placeholder="JFC-001"
                error={errors.companyCode?.message}
                {...register('companyCode')}
              />
              <NativeSelectField
                label="Account Type"
                error={errors.accountType?.message}
                {...register('accountType')}
              >
                <option value="">Select account type</option>
                <option value="private_company">Private Company</option>
                <option value="government_agency">Government Agency</option>
                <option value="ngo">NGO</option>
              </NativeSelectField>
              <NativeSelectField
                label="Industry"
                error={errors.industry?.message}
                {...register('industry')}
              >
                <option value="">Select industry</option>
                <option value="technology">Technology</option>
                <option value="healthcare">Healthcare</option>
                <option value="finance">Finance &amp; Banking</option>
                <option value="manufacturing">Manufacturing</option>
                <option value="retail">Retail</option>
                <option value="education">Education</option>
                <option value="government">Government</option>
                <option value="nonprofit">Non-Profit</option>
                <option value="other">Other</option>
              </NativeSelectField>
              <Input
                label="Primary Office"
                placeholder="Mandaluyong HQ"
                {...register('primaryOffice')}
              />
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
                label="Tax ID / TIN"
                placeholder="XXX-XXX-XXX-XXX"
                required
                error={errors.tin?.message}
                {...register('tin')}
              />
              <NativeSelectField
                label="VAT Status"
                required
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
              {/* Alias / Program Branding — free text */}
              <Input
                label="Alias / Program Branding"
                placeholder="Programang Kalusugan"
                {...register('alias')}
              />

              <NativeSelectField
                label="Parent Account"
                error={errors.parentAccountId?.message}
                {...register('parentAccountId')}
              >
                <option value="">None (top-level account)</option>
                {parentAccounts.map((acct) => (
                  <option key={acct.id} value={acct.id}>
                    {acct.name}
                    {acct.companyCode ? ` (${acct.companyCode})` : ''}
                  </option>
                ))}
              </NativeSelectField>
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
                <option value="video">Video</option>
                <option value="pdf">PDF</option>
                <option value="email">Email</option>
                <option value="webinar">Webinar</option>
                <option value="none">None</option>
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

        {/* Primary Contact */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Primary Contact (HR POC)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* ── HR POC user selector ────────────────────────────────── */}
              <div className="md:col-span-2">
                <NativeSelectField
                  label="Select HR POC User"
                  value={selectedHrPocUserId}
                  onChange={(e) => handleHrPocSelect(e.target.value)}
                  required
                  error={hrPocUserError ?? undefined}
                >
                  <option value="" disabled>
                    {hrPocUsers.length === 0
                      ? '— No HR POC users available —'
                      : 'Select an HR POC user…'}
                  </option>
                  {hrPocUsers.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.firstName} {user.lastName} — {user.email}
                    </option>
                  ))}
                </NativeSelectField>
                {selectedHrPocUser ? (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-secondary-500">
                    <Lock size={11} strokeWidth={2} aria-hidden="true" />
                    Name and email are pre-filled from the HR POC user profile and are read-only.
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-secondary-500">
                    An HR POC user must be selected to fill in the contact details below.
                  </p>
                )}
              </div>

              {/* ── Contact fields ──────────────────────────────────────── */}
              <Input
                label="First Name"
                placeholder={selectedHrPocUser ? '' : 'Select an HR POC user first'}
                required
                error={errors.contactFirstName?.message}
                disabled
                action={
                  selectedHrPocUser ? (
                    <Lock
                      size={14}
                      strokeWidth={2}
                      className="text-secondary-400"
                      aria-hidden="true"
                    />
                  ) : undefined
                }
                {...register('contactFirstName')}
              />
              <Input
                label="Last Name"
                placeholder={selectedHrPocUser ? '' : 'Select an HR POC user first'}
                required
                error={errors.contactLastName?.message}
                disabled
                action={
                  selectedHrPocUser ? (
                    <Lock
                      size={14}
                      strokeWidth={2}
                      className="text-secondary-400"
                      aria-hidden="true"
                    />
                  ) : undefined
                }
                {...register('contactLastName')}
              />
              <Input
                label="Designation"
                placeholder="HR Director"
                required
                error={errors.contactDesignation?.message}
                {...register('contactDesignation')}
              />
              <Input
                label="Email"
                type="email"
                placeholder={selectedHrPocUser ? '' : 'Select an HR POC user first'}
                required
                error={errors.contactEmail?.message}
                disabled
                action={
                  selectedHrPocUser ? (
                    <Lock
                      size={14}
                      strokeWidth={2}
                      className="text-secondary-400"
                      aria-hidden="true"
                    />
                  ) : undefined
                }
                {...register('contactEmail')}
              />
              <Input
                label="Phone"
                type="tel"
                placeholder="(02) 8123-4567"
                required
                error={errors.contactPhone?.message}
                {...register('contactPhone')}
              />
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
            <Link href="/dashboard/accounts">Cancel</Link>
          </Button>
          <Button type="submit" disabled={!isValid || isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Account'}
          </Button>
        </div>
      </form>
    </div>
  );
}
