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
  PageHeader,
  Input,
} from '@/components/ui';
import { hotlineService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function QuickRegisterPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { addToast } = useToast();

  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [accountId, setAccountId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Use a placeholder hotline log ID for quick register
      // In practice, this would be linked to an active call
      await hotlineService.quickRegister('current', {
        firstName,
        lastName,
        email,
        accountId,
      });
      addToast({
        type: 'success',
        title: 'Employee registered',
        message: `${firstName} ${lastName} has been registered and is ready for call logging.`,
      });
      router.push('/dashboard/hotline/call-log');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Quick Register"
        description="Quickly register a caller who is not in the system"
        breadcrumbs={[
          { label: 'Hotline', href: '/dashboard/hotline' },
          { label: 'Quick Register' },
        ]}
      />

      {error && (
        <div className="border-danger-200 rounded-2xl border-2 bg-danger-50 p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Basic Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Caller Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="First Name"
                placeholder="John"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <Input
                label="Last Name"
                placeholder="Doe"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
              <Input
                label="Email"
                type="email"
                placeholder="john.doe@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input label="Phone" type="tel" placeholder="(555) 123-4567" required />
            </div>
          </CardContent>
        </Card>

        {/* Employment */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Employment Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Account <span className="text-danger-500">*</span>
                </label>
                <select
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  required
                >
                  <option value="">Select company account</option>
                  <option value="acme">Acme Corporation</option>
                  <option value="globex">Globex Industries</option>
                  <option value="initech">Initech</option>
                  <option value="umbrella">Umbrella Corp</option>
                </select>
              </div>
              <Input label="Employee ID" placeholder="EMP-XXXXXX" hint="If known" />
              <Input label="Department" placeholder="e.g., Engineering, HR" />
              <Input label="Job Title" placeholder="e.g., Software Engineer" />
            </div>
          </CardContent>
        </Card>

        {/* Verification */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Verification</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Verification Method
                </label>
                <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="">Select verification method</option>
                  <option value="dob">Date of Birth</option>
                  <option value="ssn">Last 4 SSN</option>
                  <option value="empid">Employee ID</option>
                  <option value="manager">Manager Verification</option>
                  <option value="hr">HR Verification</option>
                </select>
              </div>
              <Input label="Verification Data" placeholder="Enter verification data" />
              <div className="rounded-xl bg-warning-50 p-4">
                <p className="text-sm text-warning-700">
                  <strong>Note:</strong> Quick registrations require HR verification within 24
                  hours. The employee will have limited access until verified.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reason */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Call Reason</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Reason for Call
              </label>
              <select className="mb-4 w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                <option value="">Select reason</option>
                <option value="counseling">Counseling Request</option>
                <option value="crisis">Crisis Support</option>
                <option value="info">Information Request</option>
                <option value="worklife">Work-Life Resources</option>
                <option value="legal">Legal Consultation</option>
                <option value="financial">Financial Consultation</option>
              </select>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Additional Notes
              </label>
              <textarea
                className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                rows={3}
                placeholder="Notes about the call..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/hotline">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Registering...' : 'Register & Log Call'}
          </Button>
        </div>
      </form>
    </div>
  );
}
