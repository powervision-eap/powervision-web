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
import { employeesService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function NewEmployeePage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      await employeesService.create({
        firstName: formData.get('firstName') as string,
        lastName: formData.get('lastName') as string,
        email: formData.get('email') as string,
        phone: (formData.get('phone') as string) || null,
        employeeCode: formData.get('employeeId') as string,
        accountId: formData.get('accountId') as string,
        department: (formData.get('department') as string) || null,
        designation: (formData.get('jobTitle') as string) || null,
        gender: (formData.get('gender') as string) || null,
        dateOfBirth: (formData.get('dob') as string) || null,
        location: (formData.get('workLocation') as string) || null,
      });

      addToast({
        type: 'success',
        title: 'Employee added',
        message: 'The new employee has been added successfully.',
      });

      router.push('/dashboard/employees');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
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

      {error && (
        <div className="mb-6 rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Personal Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input label="First Name" name="firstName" placeholder="John" required />
              <Input label="Last Name" name="lastName" placeholder="Doe" required />
              <Input
                label="Email"
                name="email"
                type="email"
                placeholder="john.doe@company.com"
                required
              />
              <Input label="Phone" name="phone" type="tel" placeholder="(555) 123-4567" />
              <Input label="Date of Birth" name="dob" type="date" />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">Gender</label>
                <select
                  name="gender"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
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
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Employee ID"
                name="employeeId"
                placeholder="EMP-001234"
                required
                hint="Unique employee identifier"
              />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Account <span className="text-danger-500">*</span>
                </label>
                <select
                  name="accountId"
                  required
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
                  <option value="">Select company account</option>
                  <option value="acme">Acme Corporation</option>
                  <option value="globex">Globex Industries</option>
                  <option value="initech">Initech</option>
                  <option value="umbrella">Umbrella Corp</option>
                </select>
              </div>
              <Input
                label="Department"
                name="department"
                placeholder="e.g., Engineering, HR, Sales"
              />
              <Input
                label="Job Title"
                name="jobTitle"
                placeholder="e.g., Software Engineer, Manager"
              />
              <Input label="Hire Date" name="hireDate" type="date" />
              <Input
                label="Work Location"
                name="workLocation"
                placeholder="e.g., New York, Remote"
              />
            </div>
          </CardContent>
        </Card>

        {/* EAP Eligibility */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>EAP Eligibility</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Eligibility Status
                </label>
                <select
                  name="eligibilityStatus"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
                  <option value="">Select status</option>
                  <option value="eligible">Eligible</option>
                  <option value="pending">Pending Verification</option>
                  <option value="ineligible">Ineligible</option>
                </select>
              </div>
              <Input label="Coverage Start Date" name="coverageStart" type="date" />
              <Input
                label="Sessions Available"
                name="sessions"
                type="number"
                placeholder="e.g., 6"
                hint="Number of EAP sessions available"
              />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Plan Type
                </label>
                <select
                  name="planType"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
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
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input label="Contact Name" name="emergencyName" placeholder="Jane Doe" />
              <Input
                label="Relationship"
                name="emergencyRelation"
                placeholder="e.g., Spouse, Parent"
              />
              <Input label="Phone" name="emergencyPhone" type="tel" placeholder="(555) 987-6543" />
              <Input
                label="Email"
                name="emergencyEmail"
                type="email"
                placeholder="jane.doe@email.com"
              />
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
