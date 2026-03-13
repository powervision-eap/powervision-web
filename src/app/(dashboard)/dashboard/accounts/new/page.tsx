'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
import { accountSchema, type AccountInput } from '@/lib/validators';

export default function NewAccountPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [parentAccounts, setParentAccounts] = useState<Account[]>([]);

  useEffect(() => {
    accountsService
      .list({ limit: 200 })
      .then((res) => setParentAccounts(res.data.data ?? []))
      .catch(() => {
        // Non-fatal — parent account selector remains empty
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

  const onSubmit = async (data: AccountInput) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const accountRes = await accountsService.create({
        name: data.name ?? '',
        companyCode: data.companyCode || undefined,
        accountType: data.accountType || undefined,
        alias: data.alias || undefined,
        industry: data.industry || undefined,
        primaryOffice: data.primaryOffice || undefined,
        inceptionDate: data.inceptionDate || undefined,
        terminationDate: data.terminationDate || undefined,
        tin: data.tin || undefined,
        vatStatus: data.vatStatus || null,
        birExemptionCertRef: data.birExemptionCertRef || undefined,
        logoUrl: null,
        brandColor: null,
        infomercialsFormat: data.infomercialsFormat || undefined,
        address: data.address || undefined,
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
      const pocCode = `${data.companyCode || data.name.substring(0, 6).toUpperCase()}-HR-001`;
      await accountsService.createPoc(newAccountId, {
        code: pocCode,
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
                placeholder="Acme Corporation"
                required
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="Company Code"
                placeholder="ACME-001"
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
                <option value="private_company">Private Company</option>
                <option value="government_agency">Government Agency</option>
                <option value="ngo">NGO</option>
              </NativeSelectField>
              <NativeSelectField
                label="Industry"
                required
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
                placeholder="New York HQ"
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
              <Input label="Tax ID / EIN" placeholder="XX-XXXXXXX" {...register('tin')} />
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
              <Input
                label="Alias / Program Branding"
                placeholder="Wellness Program"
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
                placeholder="https://company.com"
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
                  placeholder="123 Business Ave, Suite 100"
                  {...register('address')}
                />
              </div>
              <Input label="City" placeholder="New York" {...register('city')} />
              <Input label="State" placeholder="NY" {...register('state')} />
              <Input label="ZIP Code" placeholder="10001" {...register('zipCode')} />
              <NativeSelectField label="Country" {...register('country')}>
                <option value="">Select country</option>
                <option value="us">United States</option>
                <option value="ca">Canada</option>
                <option value="uk">United Kingdom</option>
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
              <Input
                label="First Name"
                placeholder="Jane"
                required
                error={errors.contactFirstName?.message}
                {...register('contactFirstName')}
              />
              <Input
                label="Last Name"
                placeholder="Smith"
                required
                error={errors.contactLastName?.message}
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
                placeholder="jane.smith@company.com"
                required
                error={errors.contactEmail?.message}
                {...register('contactEmail')}
              />
              <Input
                label="Phone"
                type="tel"
                placeholder="(555) 123-4567"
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
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Billing Contact"
                placeholder="Accounts Payable"
                {...register('billingContact')}
              />
              <Input
                label="Billing Email"
                type="email"
                placeholder="ap@company.com"
                {...register('billingEmail')}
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
                      placeholder="123 Billing Ave, Suite 200"
                      {...register('billingAddress')}
                    />
                  </div>
                  <Input label="Billing City" placeholder="New York" {...register('billingCity')} />
                  <Input label="Billing State" placeholder="NY" {...register('billingState')} />
                  <Input
                    label="Billing ZIP Code"
                    placeholder="10001"
                    {...register('billingZipCode')}
                  />
                  <NativeSelectField label="Billing Country" {...register('billingCountry')}>
                    <option value="">Select country</option>
                    <option value="us">United States</option>
                    <option value="ca">Canada</option>
                    <option value="uk">United Kingdom</option>
                  </NativeSelectField>
                </>
              )}
              <NativeSelectField
                label="Payment Terms"
                error={errors.paymentTerms?.message}
                {...register('paymentTerms')}
              >
                <option value="">Select payment terms</option>
                <option value="net15">Net 15</option>
                <option value="net30">Net 30</option>
                <option value="net45">Net 45</option>
                <option value="net60">Net 60</option>
              </NativeSelectField>
              <NativeSelectField
                label="Invoice Frequency"
                error={errors.invoiceFrequency?.message}
                {...register('invoiceFrequency')}
              >
                <option value="">Select frequency</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="annually">Annually</option>
              </NativeSelectField>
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
