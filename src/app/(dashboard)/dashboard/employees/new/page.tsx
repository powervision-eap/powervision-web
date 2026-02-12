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

export default function NewEmployeePage() {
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
        title="Add Employee"
        description="Register a new employee in the system"
        breadcrumbs={[
          { label: 'Employees', href: '/dashboard/employees' },
          { label: 'Add Employee' },
        ]}
      />

      <form onSubmit={handleSubmit}>
        {/* Personal Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="First Name" placeholder="John" required />
              <Input label="Last Name" placeholder="Doe" required />
              <Input label="Email" type="email" placeholder="john.doe@company.com" required />
              <Input label="Phone" type="tel" placeholder="(555) 123-4567" />
              <Input label="Date of Birth" type="date" />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Gender</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer-not">Prefer not to say</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Employment Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Employment Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Employee ID" placeholder="EMP-001234" required hint="Unique employee identifier" />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Account <span className="text-danger-500">*</span></label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select company account</option>
                  <option value="acme">Acme Corporation</option>
                  <option value="globex">Globex Industries</option>
                  <option value="initech">Initech</option>
                  <option value="umbrella">Umbrella Corp</option>
                </select>
              </div>
              <Input label="Department" placeholder="e.g., Engineering, HR, Sales" />
              <Input label="Job Title" placeholder="e.g., Software Engineer, Manager" />
              <Input label="Hire Date" type="date" />
              <Input label="Work Location" placeholder="e.g., New York, Remote" />
            </div>
          </CardContent>
        </Card>

        {/* EAP Eligibility */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>EAP Eligibility</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Eligibility Status</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select status</option>
                  <option value="eligible">Eligible</option>
                  <option value="pending">Pending Verification</option>
                  <option value="ineligible">Ineligible</option>
                </select>
              </div>
              <Input label="Coverage Start Date" type="date" />
              <Input label="Sessions Available" type="number" placeholder="e.g., 6" hint="Number of EAP sessions available" />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Plan Type</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select plan type</option>
                  <option value="standard">Standard - 6 Sessions</option>
                  <option value="enhanced">Enhanced - 12 Sessions</option>
                  <option value="premium">Premium - Unlimited</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Emergency Contact */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Emergency Contact (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Contact Name" placeholder="Jane Doe" />
              <Input label="Relationship" placeholder="e.g., Spouse, Parent" />
              <Input label="Phone" type="tel" placeholder="(555) 987-6543" />
              <Input label="Email" type="email" placeholder="jane.doe@email.com" />
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/employees">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Adding...' : 'Add Employee'}
          </Button>
        </div>
      </form>
    </div>
  );
}
