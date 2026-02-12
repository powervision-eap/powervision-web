'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  PageHeader,
} from '@/components/ui';

export default function NewAccountPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Add Account"
        description="Register a new company account"
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: 'Add Account' },
        ]}
      />

      <form onSubmit={handleSubmit}>
        {/* Company Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Company Name" placeholder="Acme Corporation" required />
              <Input label="DBA (if different)" placeholder="Doing Business As" />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Industry</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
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
              <Input label="Number of Employees" type="number" placeholder="e.g., 500" />
              <Input label="Tax ID / EIN" placeholder="XX-XXXXXXX" />
              <Input label="Website" type="url" placeholder="https://company.com" />
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Company Address</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Input label="Street Address" placeholder="123 Business Ave, Suite 100" />
              </div>
              <Input label="City" placeholder="New York" />
              <Input label="State" placeholder="NY" />
              <Input label="ZIP Code" placeholder="10001" />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Country</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Contact Name" placeholder="Jane Smith" required />
              <Input label="Title" placeholder="HR Director" />
              <Input label="Email" type="email" placeholder="jane.smith@company.com" required />
              <Input label="Phone" type="tel" placeholder="(555) 123-4567" required />
            </div>
          </CardContent>
        </Card>

        {/* Contract Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Contract Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Contract Type</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select contract type</option>
                  <option value="per-employee">Per Employee Per Month (PEPM)</option>
                  <option value="flat-rate">Flat Rate Annual</option>
                  <option value="pay-per-use">Pay Per Use</option>
                  <option value="hybrid">Hybrid Model</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">EAP Plan</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select EAP plan</option>
                  <option value="standard">Standard - 6 Sessions</option>
                  <option value="enhanced">Enhanced - 12 Sessions</option>
                  <option value="premium">Premium - Unlimited</option>
                  <option value="custom">Custom Plan</option>
                </select>
              </div>
              <Input label="Contract Start Date" type="date" />
              <Input label="Contract End Date" type="date" />
              <Input label="Eligible Employees" type="number" placeholder="e.g., 500" hint="Number of employees covered" />
              <Input label="Monthly Rate" type="number" placeholder="e.g., 5000" hint="USD per month" />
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
              ].map(service => (
                <label key={service.id} className="flex items-center gap-3 cursor-pointer group px-2 py-1 rounded-lg hover:bg-secondary-50 transition-all duration-200">
                  <input type="checkbox" defaultChecked={service.checked} className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" />
                  <span className="text-sm text-secondary-700 group-hover:text-secondary-900">{service.label}</span>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Billing Contact" placeholder="Accounts Payable" />
              <Input label="Billing Email" type="email" placeholder="ap@company.com" />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Payment Terms</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select payment terms</option>
                  <option value="net15">Net 15</option>
                  <option value="net30">Net 30</option>
                  <option value="net45">Net 45</option>
                  <option value="net60">Net 60</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Invoice Frequency</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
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
