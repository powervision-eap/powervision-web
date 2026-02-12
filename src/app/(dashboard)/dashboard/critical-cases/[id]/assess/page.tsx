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
  TextLink,
} from '@/components/ui';

const criticalCase = {
  id: 'CC-001',
  caseId: 'CASE-045',
  employee: 'Anonymous',
  account: 'Globex Industries',
  riskLevel: 'imminent',
  category: 'Suicidal Ideation',
  reportedAt: 'Jan 29, 2024 2:30 PM',
  reportedBy: 'Dr. Sarah Smith',
  description: 'Client expressed active suicidal ideation during session. Reported having a plan but no immediate access to means. Client agreed to safety planning but emotional state was highly distressed.',
  protectiveFactors: 'Has supportive spouse, mentioned wanting to see children grow up, agreed to remove medications from home',
  actionsTaken: 'Completed safety plan, emergency contact notified (spouse), follow-up call scheduled for same evening, provided crisis hotline numbers',
};

const assessmentHistory = [
  {
    id: 1,
    date: 'Jan 29, 2024 3:00 PM',
    assessor: 'Dr. Sarah Smith',
    riskLevel: 'imminent',
    notes: 'Initial assessment completed. Client remains at imminent risk. Spouse has been contacted and is with client. Follow-up call completed at 6 PM - client reports feeling calmer.',
    actions: ['Safety plan completed', 'Spouse notified', 'Follow-up call scheduled'],
  },
  {
    id: 2,
    date: 'Jan 29, 2024 6:30 PM',
    assessor: 'Dr. Sarah Smith',
    riskLevel: 'high',
    notes: 'Follow-up call completed. Client reports feeling calmer with spouse present. Agreed to attend session tomorrow morning. Risk level reduced to high but still requires close monitoring.',
    actions: ['Evening check-in completed', 'Morning session confirmed'],
  },
];

const riskConfig = {
  imminent: { label: 'Imminent', variant: 'danger' as const },
  high: { label: 'High', variant: 'danger' as const },
  medium: { label: 'Medium', variant: 'warning' as const },
  low: { label: 'Low', variant: 'info' as const },
};

export default function AssessCriticalCasePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitting(false);
  };

  const risk = riskConfig[criticalCase.riskLevel as keyof typeof riskConfig];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Risk Assessment"
        description={`Critical Case ${criticalCase.id}`}
        breadcrumbs={[
          { label: 'Critical Cases', href: '/dashboard/critical-cases' },
          { label: criticalCase.id },
          { label: 'Assess' },
        ]}
      />

      {/* Current Status */}
      <Card className="border-l-4 border-l-danger-500">
        <CardContent>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant={risk.variant} size="lg">Current Risk: {risk.label}</Badge>
              </div>
              <p className="font-medium text-secondary-900">{criticalCase.employee}</p>
              <p className="text-sm text-secondary-500">{criticalCase.account} • {criticalCase.category}</p>
              <TextLink href={`/dashboard/cases/${criticalCase.caseId}`} className="text-sm mt-1">
                {criticalCase.caseId}
              </TextLink>
            </div>
            <div className="text-right text-sm text-secondary-500">
              <p>Reported: {criticalCase.reportedAt}</p>
              <p>By: {criticalCase.reportedBy}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Original Report */}
        <Card>
          <CardHeader>
            <CardTitle>Original Report</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-secondary-500 mb-1">Risk Description</p>
                <p className="text-secondary-700">{criticalCase.description}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-secondary-500 mb-1">Protective Factors</p>
                <p className="text-secondary-700">{criticalCase.protectiveFactors}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-secondary-500 mb-1">Actions Taken</p>
                <p className="text-secondary-700">{criticalCase.actionsTaken}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="justify-start">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                Call Client
              </Button>
              <Button variant="outline" className="justify-start">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Schedule Follow-up
              </Button>
              <Button variant="outline" className="justify-start">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Email Supervisor
              </Button>
              <Button variant="outline" className="justify-start text-danger-600 border-danger-200 hover:bg-danger-50">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Emergency Alert
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* New Assessment Form */}
      <Card>
        <CardHeader>
          <CardTitle>New Assessment</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Current Risk Level</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="imminent">Imminent - Active danger</option>
                  <option value="high">High - Serious concern</option>
                  <option value="medium">Medium - Elevated risk</option>
                  <option value="low">Low - Monitoring</option>
                  <option value="resolved">Resolved - No current risk</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Next Follow-up</label>
                <input
                  type="datetime-local"
                  className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-secondary-700 mb-2">Assessment Notes <span className="text-danger-500">*</span></label>
              <textarea
                className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
                rows={4}
                placeholder="Document current status, observations, and clinical judgment..."
                required
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-secondary-700 mb-2">Actions Taken</label>
              <div className="space-y-2">
                {['Made follow-up call', 'Updated safety plan', 'Contacted emergency contact', 'Notified supervisor', 'Scheduled emergency session', 'Provided crisis resources'].map(action => (
                  <label key={action} className="flex items-center gap-2">
                    <input type="checkbox" className="w-4 h-4 text-primary-600 rounded" />
                    <span className="text-sm text-secondary-700">{action}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" asChild>
                <Link href="/dashboard/critical-cases">Cancel</Link>
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Assessment'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Assessment History */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {assessmentHistory.map(assessment => {
              const assessmentRisk = riskConfig[assessment.riskLevel as keyof typeof riskConfig];
              return (
                <div key={assessment.id} className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Badge variant={assessmentRisk.variant}>{assessmentRisk.label}</Badge>
                      <span className="text-sm text-secondary-500">{assessment.assessor}</span>
                    </div>
                    <span className="text-sm text-secondary-400">{assessment.date}</span>
                  </div>
                  <p className="text-secondary-700 mb-3">{assessment.notes}</p>
                  <div className="flex flex-wrap gap-2">
                    {assessment.actions.map(action => (
                      <Badge key={action} variant="secondary" size="sm">{action}</Badge>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
