'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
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
  Checkbox,
} from '@/components/ui';
import { accountsService, type Account } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { accountEditSchema, type AccountEditInput } from '@/lib/validators';

export default function EditAccountPage() {
  const params = useParams();
  const accountId = params.id as string;
  const router = useRouter();
  const { addToast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [parentAccounts, setParentAccounts] = useState<Account[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    trigger,
    formState: { errors, isValid },
  } = useForm<AccountEditInput>({
    resolver: zodResolver(accountEditSchema),
    mode: 'onChange',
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
        const [accountRes, parentRes] = await Promise.all([
          accountsService.getById(accountId),
          // TODO: replace with search endpoint once accounts exceed 200 — dropdown silently truncates beyond this limit
          accountsService.list({ limit: 200 }).catch(() => ({ data: { data: [] } })),
        ]);
        if (!cancelled) {
          const account = accountRes.data.data;
          setParentAccounts((parentRes.data.data ?? []).filter((a) => a.id !== accountId));

          // Pre-fill form from fetched account data
          reset({
            name: account.name ?? '',
            companyCode: account.companyCode ?? undefined,
            accountType: (account.accountType as AccountEditInput['accountType']) ?? undefined,
            alias: account.alias ?? undefined,
            industry: (account.industry as AccountEditInput['industry']) ?? undefined,
            primaryOffice: account.primaryOffice ?? undefined,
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
            parentAccountId: account.parentAccountId ?? '',
            billingSameAsMailing: account.billingSameAsMailing ?? true,
            billingAddress: account.billingAddress ?? undefined,
            billingCity: account.billingCity ?? undefined,
            billingState: account.billingState ?? undefined,
            billingZipCode: account.billingZipCode ?? undefined,
            billingCountry: account.billingCountry ?? undefined,
          });
          // Force validation run on pre-filled data so the Save button is enabled
          // immediately. Without this, mode:'onChange' leaves isValid=false until
          // the user interacts with a field.
          void trigger();
        }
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
  }, [accountId, reset, trigger]);

  const onSubmit = async (data: AccountEditInput) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      await accountsService.update(accountId, {
        name: data.name ?? '',
        companyCode: data.companyCode || undefined,
        accountType: data.accountType || undefined,
        alias: data.alias || undefined,
        industry: data.industry || undefined,
        primaryOffice: data.primaryOffice || undefined,
        inceptionDate: data.inceptionDate || undefined,
        terminationDate: data.terminationDate || undefined,
        tin: data.tin,
        vatStatus: data.vatStatus,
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
        parentAccountId: data.parentAccountId || undefined,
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

        {/* Billing Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Billing Information</CardTitle>
          </CardHeader>
          <CardContent>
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
            <Link href={`/dashboard/accounts/${accountId}`}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={!isValid || isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
