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

export default function NewCasePage() {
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
        title="Create New Case"
        description="Open a new case for an employee"
        breadcrumbs={[
          { label: 'Cases', href: '/dashboard/cases' },
          { label: 'New Case' },
        ]}
      />

      <form onSubmit={handleSubmit}>
        {/* Employee Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Employee Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Employee ID"
                placeholder="Search by employee ID"
                hint="Enter the employee's ID to auto-fill information"
              />
              <Input
                label="Employee Name"
                placeholder="Full name"
              />
              <Input
                label="Email"
                type="email"
                placeholder="employee@company.com"
              />
              <Input
                label="Phone"
                type="tel"
                placeholder="(555) 123-4567"
              />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Account</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select company account</option>
                  <option value="acme">Acme Corporation</option>
                  <option value="globex">Globex Industries</option>
                  <option value="initech">Initech</option>
                  <option value="umbrella">Umbrella Corp</option>
                </select>
              </div>
              <Input
                label="Department"
                placeholder="e.g., Engineering, HR, Sales"
              />
            </div>
          </CardContent>
        </Card>

        {/* Case Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Case Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Case Type</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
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
                <label className="block text-sm font-medium text-secondary-700 mb-2">Priority</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select priority level</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Referral Source</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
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
              />
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Presenting Issue
              </label>
              <textarea
                className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
                rows={4}
                placeholder="Describe the employee's presenting issue..."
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Assigned Provider</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select a provider</option>
                  <option value="dr-smith">Dr. Sarah Smith - Counseling</option>
                  <option value="dr-johnson">Dr. Michael Johnson - Substance Abuse</option>
                  <option value="dr-williams">Dr. Emily Williams - Family Therapy</option>
                  <option value="unassigned">Unassigned - Match Later</option>
                </select>
                <p className="mt-2 text-sm text-secondary-500">Leave unassigned to match based on availability</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Preferred Language</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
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
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Special Requirements
              </label>
              <textarea
                className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Preferred Date"
                type="date"
              />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Preferred Time</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select preferred time</option>
                  <option value="morning">Morning (9am - 12pm)</option>
                  <option value="afternoon">Afternoon (12pm - 5pm)</option>
                  <option value="evening">Evening (5pm - 8pm)</option>
                  <option value="any">Any Time</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Session Type</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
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
