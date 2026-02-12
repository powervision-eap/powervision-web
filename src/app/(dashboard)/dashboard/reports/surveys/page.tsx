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
} from '@/components/ui';

const surveys = [
  {
    id: 'SURV-001',
    name: 'Client Satisfaction Survey',
    type: 'Post-Session',
    status: 'active',
    responses: 1245,
    avgRating: 4.6,
    lastResponse: 'Jan 29, 2025',
    completionRate: 68,
  },
  {
    id: 'SURV-002',
    name: 'Service Quality Assessment',
    type: 'Quarterly',
    status: 'active',
    responses: 456,
    avgRating: 4.4,
    lastResponse: 'Jan 28, 2025',
    completionRate: 42,
  },
  {
    id: 'SURV-003',
    name: 'Provider Feedback Form',
    type: 'Post-Case',
    status: 'active',
    responses: 892,
    avgRating: 4.7,
    lastResponse: 'Jan 29, 2025',
    completionRate: 55,
  },
  {
    id: 'SURV-004',
    name: 'EAP Awareness Survey',
    type: 'Annual',
    status: 'draft',
    responses: 0,
    avgRating: null,
    lastResponse: null,
    completionRate: 0,
  },
  {
    id: 'SURV-005',
    name: 'Workplace Wellness Check',
    type: 'Monthly',
    status: 'paused',
    responses: 234,
    avgRating: 4.2,
    lastResponse: 'Dec 15, 2024',
    completionRate: 31,
  },
];

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  draft: { label: 'Draft', variant: 'secondary' as const },
  paused: { label: 'Paused', variant: 'warning' as const },
  closed: { label: 'Closed', variant: 'secondary' as const },
};

export default function SurveysPage() {
  const [filter, setFilter] = useState('all');

  const filteredSurveys = filter === 'all'
    ? surveys
    : surveys.filter(s => s.status === filter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Surveys"
        description="Manage satisfaction surveys and feedback forms"
        breadcrumbs={[
          { label: 'Reports', href: '/dashboard/reports' },
          { label: 'Surveys' },
        ]}
        actions={
          <Button>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Survey
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Surveys</p>
          <p className="text-2xl font-bold text-secondary-900">{surveys.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active</p>
          <p className="text-2xl font-bold text-success-600">{surveys.filter(s => s.status === 'active').length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Responses</p>
          <p className="text-2xl font-bold text-primary-600">{surveys.reduce((acc, s) => acc + s.responses, 0).toLocaleString()}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Avg Satisfaction</p>
          <p className="text-2xl font-bold text-success-600">4.5/5</p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'active', 'draft', 'paused'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              filter === f
                ? 'bg-primary-600 text-white'
                : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Surveys List */}
      <Card>
        <CardHeader>
          <CardTitle>Surveys ({filteredSurveys.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredSurveys.map(survey => {
              const status = statusConfig[survey.status as keyof typeof statusConfig];
              return (
                <div key={survey.id} className="p-6 hover:bg-secondary-50/50 transition-all duration-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm text-secondary-500">{survey.id}</span>
                        <Badge variant={status.variant}>{status.label}</Badge>
                        <Badge variant="secondary">{survey.type}</Badge>
                      </div>
                      <p className="font-medium text-secondary-900">{survey.name}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-secondary-500">
                        <span>{survey.responses.toLocaleString()} responses</span>
                        {survey.avgRating && (
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4 text-warning-500" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            {survey.avgRating}
                          </span>
                        )}
                        <span>{survey.completionRate}% completion</span>
                      </div>
                    </div>
                    <div className="text-right">
                      {survey.lastResponse && (
                        <p className="text-sm text-secondary-500">Last: {survey.lastResponse}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-end mt-4 pt-4 border-t border-secondary-100 gap-2">
                    {survey.status === 'active' && (
                      <>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/reports/survey-results?id=${survey.id}`}>View Results</Link>
                        </Button>
                        <Button variant="outline" size="sm">Share Link</Button>
                      </>
                    )}
                    {survey.status === 'draft' && (
                      <Button size="sm">Publish</Button>
                    )}
                    {survey.status === 'paused' && (
                      <Button size="sm">Resume</Button>
                    )}
                    <Button variant="ghost" size="sm">Edit</Button>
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
