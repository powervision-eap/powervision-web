'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  PageHeader,
} from '@/components/ui';
import { accountsService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function NewAccountPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [billingSameAsMailing, setBillingSameAsMailing] = useState(true);
  const [inceptionDate, setInceptionDate] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      const industry = formData.get('industry') as string;
      await accountsService.create({
        name: formData.get('companyName') as string,
        companyCode: (formData.get('companyCode') as string) || undefined,
        alias: (formData.get('alias') as string) || undefined,
        accountType: (formData.get('accountType') as string) || undefined,
        industry: industry === '' ? undefined : industry,
        headcount: Number(formData.get('employees')) || 0,
        primaryOffice: (formData.get('primaryOffice') as string) || undefined,
        inceptionDate: (formData.get('inceptionDate') as string) || undefined,
        terminationDate: (formData.get('terminationDate') as string) || undefined,
        tin: (formData.get('taxId') as string) || undefined,
        vatStatus: null,
        logoUrl: null,
        brandColor: null,
        infomercialsFormat: (formData.get('infomercialsFormat') as string) || undefined,
        address: (formData.get('street') as string) || undefined,
        city: (formData.get('city') as string) || undefined,
        state: (formData.get('state') as string) || undefined,
        zipCode: (formData.get('zip') as string) || undefined,
        country: (formData.get('country') as string) || undefined,
        phone: (formData.get('contactPhone') as string) || undefined,
        email: (formData.get('contactEmail') as string) || undefined,
        website: (formData.get('website') as string) || undefined,
        billingSameAsMailing: billingSameAsMailing,
        billingAddress: (formData.get('billingAddress') as string) || undefined,
        billingCity: (formData.get('billingCity') as string) || undefined,
        billingState: (formData.get('billingState') as string) || undefined,
        billingZipCode: (formData.get('billingZipCode') as string) || undefined,
        billingCountry: (formData.get('billingCountry') as string) || undefined,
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
      setError(getErrorMessage(err));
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

      {error && (
        <div className="mb-6 rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{error}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && isSubmitting) {
            e.preventDefault();
          }
        }}
      >
        {/* Company Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Company Name"
                name="companyName"
                placeholder="Acme Corporation"
                required
              />
              <Input label="Company Code" name="companyCode" placeholder="ACME-001" />
              <Input label="Alias" name="alias" placeholder="ACME" />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Account Type
                </label>
                <select
                  name="accountType"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
                  <option value="">Select account type</option>
                  <option value="corporate">Corporate</option>
                  <option value="enterprise">Enterprise</option>
                  <option value="smb">SMB</option>
                  <option value="government">Government</option>
                  <option value="nonprofit">Non-Profit</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Industry
                </label>
                <select
                  name="industry"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
                  <option value="">Select industry</option>
                  <option value="technology">Technology</option>
                  <option value="healthcare">Healthcare</option>
                  <option value="finance">Finance & Banking</option>
                  <option value="manufacturing">Manufacturing</option>
                  <option value="retail">Retail</option>
                  <option value="education">Education</option>
                  <option value="government">Government</option>
                  <option value="nonprofit">Non-Profit</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <Input
                label="Number of Employees"
                name="employees"
                type="number"
                placeholder="e.g., 500"
                required
              />
              <Input label="Primary Office" name="primaryOffice" placeholder="New York HQ" />
              <Input
                label="Inception Date"
                name="inceptionDate"
                type="date"
                max={new Date().toISOString().split('T')[0]}
                value={inceptionDate}
                onChange={(e) => setInceptionDate(e.target.value)}
                required
              />
              <Input
                label="Termination Date"
                name="terminationDate"
                type="date"
                min={inceptionDate || undefined}
              />
              <Input label="Tax ID / EIN" name="taxId" placeholder="XX-XXXXXXX" />
              <Input label="Website" name="website" type="url" placeholder="https://company.com" />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Infomercials Format
                </label>
                <select
                  name="infomercialsFormat"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
                  <option value="">Select format</option>
                  <option value="video">Video</option>
                  <option value="pdf">PDF</option>
                  <option value="email">Email</option>
                  <option value="webinar">Webinar</option>
                  <option value="none">None</option>
                </select>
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
                  name="street"
                  placeholder="123 Business Ave, Suite 100"
                />
              </div>
              <Input label="City" name="city" placeholder="New York" />
              <Input label="State" name="state" placeholder="NY" />
              <Input label="ZIP Code" name="zip" placeholder="10001" />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">Country</label>
                <select
                  name="country"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
                  <option value="">Select country</option>
                  <option value="us">United States</option>
                  <option value="ca">Canada</option>
                  <option value="uk">United Kingdom</option>
                </select>
              </div>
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
              <Input label="Contact Name" name="contactName" placeholder="Jane Smith" required />
              <Input label="Title" name="contactTitle" placeholder="HR Director" />
              <Input
                label="Email"
                name="contactEmail"
                type="email"
                placeholder="jane.smith@company.com"
                required
              />
              <Input
                label="Phone"
                name="contactPhone"
                type="tel"
                placeholder="(555) 123-4567"
                required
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
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Contract Type
                </label>
                <select
                  name="contractType"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
                  <option value="">Select contract type</option>
                  <option value="per-employee">Per Employee Per Month (PEPM)</option>
                  <option value="flat-rate">Flat Rate Annual</option>
                  <option value="pay-per-use">Pay Per Use</option>
                  <option value="hybrid">Hybrid Model</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  EAP Plan
                </label>
                <select
                  name="eapPlan"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
                  <option value="">Select EAP plan</option>
                  <option value="standard">Standard - 6 Sessions</option>
                  <option value="enhanced">Enhanced - 12 Sessions</option>
                  <option value="premium">Premium - Unlimited</option>
                  <option value="custom">Custom Plan</option>
                </select>
              </div>

              <Input
                label="Eligible Employees"
                name="eligibleEmployees"
                type="number"
                placeholder="e.g., 500"
                hint="Number of employees covered"
              />
              <Input
                label="Monthly Rate"
                name="monthlyRate"
                type="number"
                placeholder="e.g., 5000"
                hint="USD per month"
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
              <Input label="Billing Contact" name="billingContact" placeholder="Accounts Payable" />
              <Input
                label="Billing Email"
                name="billingEmail"
                type="email"
                placeholder="ap@company.com"
              />
              <div className="md:col-span-2">
                <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1">
                  <input
                    type="checkbox"
                    name="billingSameAsMailing"
                    checked={billingSameAsMailing}
                    onChange={(e) => setBillingSameAsMailing(e.currentTarget.checked)}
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
                      name="billingAddress"
                      placeholder="123 Billing Ave, Suite 200"
                    />
                  </div>
                  <Input label="Billing City" name="billingCity" placeholder="New York" />
                  <Input label="Billing State" name="billingState" placeholder="NY" />
                  <Input label="Billing ZIP Code" name="billingZipCode" placeholder="10001" />
                  <div>
                    <label className="mb-2 block text-sm font-medium text-secondary-700">
                      Billing Country
                    </label>
                    <select
                      name="billingCountry"
                      className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                    >
                      <option value="">Select country</option>
                      <option value="us">United States</option>
                      <option value="ca">Canada</option>
                      <option value="uk">United Kingdom</option>
                    </select>
                  </div>
                </>
              )}
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Payment Terms
                </label>
                <select
                  name="paymentTerms"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
                  <option value="">Select payment terms</option>
                  <option value="net15">Net 15</option>
                  <option value="net30">Net 30</option>
                  <option value="net45">Net 45</option>
                  <option value="net60">Net 60</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Invoice Frequency
                </label>
                <select
                  name="invoiceFrequency"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
                  <option value="">Select frequency</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="annually">Annually</option>
                </select>
              </div>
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
