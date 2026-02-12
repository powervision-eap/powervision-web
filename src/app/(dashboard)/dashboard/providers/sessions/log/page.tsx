'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Input,
} from '@/components/ui';

export default function SessionLogPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Log Session"
        description="Record session details and notes"
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: 'Sessions', href: '/dashboard/providers/sessions/history' },
          { label: 'Log Session' },
        ]}
      />

      {/* Case Context */}
      <Card className="bg-secondary-50">
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
                JD
              </div>
              <div>
                <p className="font-medium text-secondary-900">John Doe</p>
                <p className="text-sm text-secondary-500">CASE-001 • Counseling</p>
                <p className="text-sm text-secondary-500">Acme Corporation</p>
              </div>
            </div>
            <div className="text-right">
              <Badge variant="info">Session #4</Badge>
              <p className="text-sm text-secondary-500 mt-1">4 of 12 sessions</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit}>
        {/* Session Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Session Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Session Date" type="date" required />
              <Input label="Session Time" type="time" required />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Duration</label>
                <select defaultValue="60" className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="90">90 minutes</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Session Type</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="video">Video Call</option>
                  <option value="phone">Phone Call</option>
                  <option value="in-person">In-Person</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Session Status</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="completed">Completed</option>
                  <option value="no-show">No Show</option>
                  <option value="cancelled">Cancelled by Client</option>
                  <option value="cancelled-provider">Cancelled by Provider</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Session Category</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="regular">Regular Session</option>
                  <option value="initial">Initial Assessment</option>
                  <option value="followup">Follow-up</option>
                  <option value="closing">Case Closing</option>
                  <option value="crisis">Crisis Intervention</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Clinical Notes */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Clinical Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Presenting Issue / Focus of Session</label>
                <textarea
                  className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
                  rows={3}
                  placeholder="What was the primary focus of this session?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Session Summary</label>
                <textarea
                  className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
                  rows={5}
                  placeholder="Summarize the session content and client response..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Interventions Used</label>
                <textarea
                  className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
                  rows={2}
                  placeholder="List therapeutic interventions or techniques used..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Plan / Next Steps</label>
                <textarea
                  className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
                  rows={2}
                  placeholder="Treatment plan and goals for next session..."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Assessment */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Risk Assessment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Current Risk Level</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="none">No Risk Identified</option>
                  <option value="low">Low Risk</option>
                  <option value="medium">Medium Risk</option>
                  <option value="high">High Risk - Requires Review</option>
                  <option value="imminent">Imminent Risk - Immediate Action Required</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Client Progress</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="improving">Improving</option>
                  <option value="stable">Stable</option>
                  <option value="declining">Declining</option>
                  <option value="crisis">In Crisis</option>
                </select>
              </div>
            </div>
            <div className="mt-4 p-4 bg-warning-50 rounded-xl">
              <p className="text-sm text-warning-700">
                <strong>Note:</strong> If client presents with high or imminent risk, please complete a Critical Case Report after submitting this session log.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/providers/cases">Cancel</Link>
          </Button>
          <Button variant="outline">Save as Draft</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit Session Log'}
          </Button>
        </div>
      </form>
    </div>
  );
}
