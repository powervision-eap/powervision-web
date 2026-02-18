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
import { casesService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function NewCasePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { addToast } = useToast();

  // Form state
  const [employeeId, setEmployeeId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [categoryCode, setCategoryCode] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [sessionLimit, setSessionLimit] = useState('6');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await casesService.create({
        employeeId,
        accountId: accountId || undefined,
        categoryCode: categoryCode || undefined,
        priority,
        summary,
        description: description || undefined,
        sessionLimit: parseInt(sessionLimit) || 6,
      });
      addToast({
        type: 'success',
        title: 'Case created',
        message: `Case ${response.data.data.caseNumber} has been created successfully.`,
      });
      router.push(`/dashboard/cases/${response.data.data.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Create New Case"
        description="Open a new case for an employee"
        breadcrumbs={[{ label: 'Cases', href: '/dashboard/cases' }, { label: 'New Case' }]}
      />

      {error && (
        <div className="border-danger-200 mb-6 rounded-2xl border-2 bg-danger-50 p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Employee Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Employee Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Employee ID"
                placeholder="Search by employee ID"
                hint="Enter the employee's ID to auto-fill information"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                required
              />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">Account</label>
                <select
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                >
                  <option value="">Select company account</option>
                  <option value="acme">Acme Corporation</option>
                  <option value="globex">Globex Industries</option>
                  <option value="initech">Initech</option>
                  <option value="umbrella">Umbrella Corp</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Case Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Case Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Case Type
                </label>
                <select
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  value={categoryCode}
                  onChange={(e) => setCategoryCode(e.target.value)}
                >
                  <option value="">Select case type</option>
                  <option value="counseling">Counseling</option>
                  <option value="legal">Legal Assistance</option>
                  <option value="financial">Financial Guidance</option>
                  <option value="worklife">Work-Life Balance</option>
                  <option value="crisis">Crisis Intervention</option>
                  <option value="substance">Substance Abuse</option>
                  <option value="family">Family Support</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Priority
                </label>
                <select
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as 'low' | 'medium' | 'high' | 'critical')
                  }
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Referral Source
                </label>
                <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="">How was this case referred?</option>
                  <option value="hotline">Hotline Call</option>
                  <option value="self">Self-Referral</option>
                  <option value="manager">Manager Referral</option>
                  <option value="hr">HR Referral</option>
                  <option value="provider">Provider Referral</option>
                </select>
              </div>
              <Input
                label="Sessions Authorized"
                type="number"
                placeholder="e.g., 6"
                hint="Number of sessions covered"
                value={sessionLimit}
                onChange={(e) => setSessionLimit(e.target.value)}
              />
            </div>
            <div className="mt-4">
              <Input
                label="Summary"
                placeholder="Brief summary of the case"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                required
              />
            </div>
            <div className="mt-4">
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Presenting Issue
              </label>
              <textarea
                className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                rows={4}
                placeholder="Describe the employee's presenting issue..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Provider Assignment */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Provider Assignment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Assigned Provider
                </label>
                <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="">Select a provider</option>
                  <option value="dr-smith">Dr. Sarah Smith - Counseling</option>
                  <option value="dr-johnson">Dr. Michael Johnson - Substance Abuse</option>
                  <option value="dr-williams">Dr. Emily Williams - Family Therapy</option>
                  <option value="unassigned">Unassigned - Match Later</option>
                </select>
                <p className="mt-2 text-sm text-secondary-500">
                  Leave unassigned to match based on availability
                </p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Preferred Language
                </label>
                <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="">Select language</option>
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="zh">Mandarin</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Special Requirements
              </label>
              <textarea
                className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                rows={3}
                placeholder="Any special requirements or accommodations needed..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Initial Appointment */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Initial Appointment (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input label="Preferred Date" type="date" />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Preferred Time
                </label>
                <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="">Select preferred time</option>
                  <option value="morning">Morning (9am - 12pm)</option>
                  <option value="afternoon">Afternoon (12pm - 5pm)</option>
                  <option value="evening">Evening (5pm - 8pm)</option>
                  <option value="any">Any Time</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Session Type
                </label>
                <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="">Select session type</option>
                  <option value="video">Video Call</option>
                  <option value="phone">Phone Call</option>
                  <option value="in-person">In-Person</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/cases">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Case'}
          </Button>
        </div>
      </form>
    </div>
  );
}
