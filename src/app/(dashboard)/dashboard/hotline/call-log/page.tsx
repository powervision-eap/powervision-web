'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
} from '@/components/ui';

export default function CallLogPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setIsTimerRunning(false);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Log Call"
        description="Record details of the current hotline call"
        breadcrumbs={[
          { label: 'Hotline', href: '/dashboard/hotline' },
          { label: 'Log Call' },
        ]}
      />

      {/* Call Timer */}
      <Card className="bg-primary-50 border-primary-200">
        <CardContent className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-primary-600">Call Duration</p>
              <p className="text-3xl font-bold text-primary-700 font-mono">{formatDuration(callDuration)}</p>
            </div>
          </div>
          <Button
            variant={isTimerRunning ? 'danger' : 'outline'}
            onClick={() => setIsTimerRunning(!isTimerRunning)}
          >
            {isTimerRunning ? 'End Call' : 'Resume Timer'}
          </Button>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit}>
        {/* Caller Info */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Caller Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-secondary-50 rounded-xl mb-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-secondary-500">Name</p>
                  <p className="font-medium text-secondary-900">John Doe</p>
                </div>
                <div>
                  <p className="text-secondary-500">Account</p>
                  <p className="font-medium text-secondary-900">Acme Corporation</p>
                </div>
                <div>
                  <p className="text-secondary-500">Employee ID</p>
                  <p className="font-medium text-secondary-900">EMP-001234</p>
                </div>
                <div>
                  <p className="text-secondary-500">Sessions</p>
                  <p className="font-medium text-secondary-900">3 of 12 used</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Badge variant="success">Verified Caller</Badge>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/employees/emp-1">View Full Profile</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Call Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Call Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Call Type <span className="text-danger-500">*</span></label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200" required>
                  <option value="">Select call type</option>
                  <option value="intake">New Intake</option>
                  <option value="followup">Follow-up</option>
                  <option value="crisis">Crisis</option>
                  <option value="info">Information Request</option>
                  <option value="scheduling">Scheduling</option>
                  <option value="feedback">Feedback/Complaint</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Problem Category</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select category</option>
                  <option value="anxiety">Anxiety/Stress</option>
                  <option value="depression">Depression</option>
                  <option value="relationship">Relationship Issues</option>
                  <option value="work">Work-Related</option>
                  <option value="substance">Substance Abuse</option>
                  <option value="grief">Grief/Loss</option>
                  <option value="financial">Financial Concerns</option>
                  <option value="legal">Legal Issues</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Risk Level</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="none">No Risk Identified</option>
                  <option value="low">Low Risk</option>
                  <option value="medium">Medium Risk</option>
                  <option value="high">High Risk</option>
                  <option value="imminent">Imminent Risk</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Outcome</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select outcome</option>
                  <option value="case-created">Case Created</option>
                  <option value="case-linked">Linked to Existing Case</option>
                  <option value="scheduled">Session Scheduled</option>
                  <option value="info-provided">Information Provided</option>
                  <option value="referral">External Referral</option>
                  <option value="followup">Follow-up Required</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Call Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
              rows={5}
              placeholder="Enter detailed notes about the call..."
            />
            <p className="text-xs text-secondary-400 mt-2">
              Include presenting issue, caller&apos;s emotional state, actions taken, and any follow-up required.
            </p>
          </CardContent>
        </Card>

        {/* Follow-up */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Follow-up Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer group px-2 py-1 rounded-lg hover:bg-secondary-50 transition-all duration-200">
                <input type="checkbox" className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">Create new case</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group px-2 py-1 rounded-lg hover:bg-secondary-50 transition-all duration-200">
                <input type="checkbox" className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">Schedule session</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group px-2 py-1 rounded-lg hover:bg-secondary-50 transition-all duration-200">
                <input type="checkbox" className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">Flag for follow-up call</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group px-2 py-1 rounded-lg hover:bg-secondary-50 transition-all duration-200">
                <input type="checkbox" className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">Send resources via email</span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/hotline">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Call Log'}
          </Button>
        </div>
      </form>
    </div>
  );
}
