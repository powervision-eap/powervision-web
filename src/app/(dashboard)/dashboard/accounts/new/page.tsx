'use client';

import { useState } from 'react';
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
} from '@/components/ui';
import { accountsService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { accountSchema, type AccountInput } from '@/lib/validators';

export default function NewAccountPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AccountInput>({
    resolver: zodResolver(accountSchema),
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
      await accountsService.create({
        name: data.name ?? '',
        companyCode: data.companyCode || undefined,
        alias: data.alias || undefined,
        accountType: data.accountType || undefined,
        industry: data.industry || undefined,
        headcount: data.headcount ?? 0,
        primaryOffice: data.primaryOffice || undefined,
        inceptionDate: data.inceptionDate || undefined,
        terminationDate: data.terminationDate || undefined,
        tin: data.tin || undefined,
        vatStatus: null,
        logoUrl: null,
        brandColor: null,
        infomercialsFormat: data.infomercialsFormat || undefined,
        address: data.address || undefined,
        city: data.city || undefined,
        state: data.state || undefined,
        zipCode: data.zipCode || undefined,
        country: data.country || undefined,
        phone: data.contactPhone || undefined,
        email: data.contactEmail || undefined,
        website: data.website || undefined,
        billingSameAsMailing: data.billingSameAsMailing ?? true,
        billingAddress: data.billingAddress || undefined,
        billingCity: data.billingCity || undefined,
        billingState: data.billingState || undefined,
        billingZipCode: data.billingZipCode || undefined,
        billingCountry: data.billingCountry || undefined,
        managerId: undefined,
        parentAccountId: undefined,
      });

      addToast({
        type: 'success',
        title: 'Account created',
        message: 'The new account has been created successfully.',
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
              <Input label="Company Code" placeholder="ACME-001" {...register('companyCode')} />
              <Input label="Alias" placeholder="ACME" {...register('alias')} />
              <NativeSelectField
                label="Account Type"
                error={errors.accountType?.message}
                {...register('accountType')}
              >
                <option value="">Select account type</option>
                <option value="corporate">Corporate</option>
                <option value="enterprise">Enterprise</option>
                <option value="smb">SMB</option>
                <option value="government">Government</option>
                <option value="nonprofit">Non-Profit</option>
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
                label="Number of Employees"
                type="number"
                placeholder="e.g., 500"
                error={errors.headcount?.message}
                {...register('headcount')}
              />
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
                label="Contact Name"
                placeholder="Jane Smith"
                required
                error={errors.contactName?.message}
                {...register('contactName')}
              />
              <Input label="Title" placeholder="HR Director" {...register('contactTitle')} />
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
                {...register('contactPhone')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Contract Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Contract Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <NativeSelectField
                label="Contract Type"
                error={errors.contractType?.message}
                {...register('contractType')}
              >
                <option value="">Select contract type</option>
                <option value="per-employee">Per Employee Per Month (PEPM)</option>
                <option value="flat-rate">Flat Rate Annual</option>
                <option value="pay-per-use">Pay Per Use</option>
                <option value="hybrid">Hybrid Model</option>
              </NativeSelectField>
              <NativeSelectField
                label="EAP Plan"
                error={errors.eapPlan?.message}
                {...register('eapPlan')}
              >
                <option value="">Select EAP plan</option>
                <option value="standard">Standard - 6 Sessions</option>
                <option value="enhanced">Enhanced - 12 Sessions</option>
                <option value="premium">Premium - Unlimited</option>
                <option value="custom">Custom Plan</option>
              </NativeSelectField>
              <Input
                label="Eligible Employees"
                type="number"
                placeholder="e.g., 500"
                hint="Number of employees covered"
                {...register('eligibleEmployees')}
              />
              <Input
                label="Monthly Rate"
                type="number"
                placeholder="e.g., 5000"
                hint="USD per month"
                {...register('monthlyRate')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Services */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Included Services</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { id: 'counseling', label: 'Counseling Services', checked: true },
                { id: 'crisis', label: '24/7 Crisis Hotline', checked: true },
                { id: 'legal', label: 'Legal Consultations', checked: false },
                { id: 'financial', label: 'Financial Consultations', checked: false },
                { id: 'worklife', label: 'Work-Life Resources', checked: true },
                { id: 'manager', label: 'Manager Training', checked: false },
                { id: 'webinars', label: 'Employee Webinars', checked: false },
                { id: 'reporting', label: 'Utilization Reporting', checked: true },
              ].map((service) => (
                <label
                  key={service.id}
                  className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50"
                >
                  <input
                    type="checkbox"
                    name={`service_${service.id}`}
                    defaultChecked={service.checked}
                    className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                    {service.label}
                  </span>
                </label>
              ))}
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
                <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1">
                  <input
                    type="checkbox"
                    checked={billingSameAsMailing}
                    onChange={(e) => setValue('billingSameAsMailing', e.currentTarget.checked)}
                    className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm font-medium text-secondary-700">
                    Billing address is same as company address
                  </span>
                </label>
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
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Account'}
          </Button>
        </div>
      </form>
    </div>
  );
}
