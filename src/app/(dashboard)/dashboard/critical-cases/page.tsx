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
import { useToast } from '@/stores/ui-store';

const criticalCases = [
  {
    id: 'CC-001',
    caseId: 'CASE-045',
    employee: 'Anonymous',
    account: 'Globex Industries',
    riskLevel: 'imminent',
    category: 'Suicidal Ideation',
    reportedAt: 'Jan 29, 2024 2:30 PM',
    reportedBy: 'Dr. Sarah Smith',
    status: 'active',
    lastAssessment: 'Jan 29, 2024 3:00 PM',
    nextFollowUp: 'Jan 30, 2024 9:00 AM',
  },
  {
    id: 'CC-002',
    caseId: 'CASE-012',
    employee: 'Tom Wilson',
    account: 'Initech',
    riskLevel: 'high',
    category: 'Self-Harm',
    reportedAt: 'Jan 28, 2024 11:00 AM',
    reportedBy: 'Dr. Michael Johnson',
    status: 'monitoring',
    lastAssessment: 'Jan 28, 2024 4:00 PM',
    nextFollowUp: 'Jan 31, 2024 10:00 AM',
  },
  {
    id: 'CC-003',
    caseId: 'CASE-089',
    employee: 'Jane Smith',
    account: 'Acme Corporation',
    riskLevel: 'medium',
    category: 'Domestic Violence',
    reportedAt: 'Jan 25, 2024 9:15 AM',
    reportedBy: 'Sarah Admin',
    status: 'monitoring',
    lastAssessment: 'Jan 27, 2024 2:00 PM',
    nextFollowUp: 'Feb 1, 2024 11:00 AM',
  },
];

const riskConfig = {
  imminent: { label: 'Imminent', variant: 'danger' as const, color: 'bg-danger-500' },
  high: { label: 'High', variant: 'danger' as const, color: 'bg-danger-400' },
  medium: { label: 'Medium', variant: 'warning' as const, color: 'bg-warning-500' },
  low: { label: 'Low', variant: 'info' as const, color: 'bg-info-500' },
};

const statusConfig = {
  active: { label: 'Active Response', variant: 'danger' as const },
  monitoring: { label: 'Monitoring', variant: 'warning' as const },
  resolved: { label: 'Resolved', variant: 'success' as const },
};

export default function CriticalCasesPage() {
  const [filter, setFilter] = useState('all');
  const { addToast } = useToast();

  const handleTakeAction = (caseId: string) => {
    addToast({
      type: 'warning',
      title: 'Action required',
      message: `Initiating emergency protocol for case ${caseId}. Crisis team has been alerted.`,
    });
  };

  const filteredCases = filter === 'all'
    ? criticalCases
    : criticalCases.filter(c => c.riskLevel === filter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Critical Cases"
        description="Monitor and manage high-risk cases"
        breadcrumbs={[
          { label: 'Critical Cases' },
        ]}
        actions={
          <Button size="sm" asChild>
            <Link href="/dashboard/critical-cases/create">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Report Critical Case
            </Link>
          </Button>
        }
      />

      {/* Alert Banner */}
      {criticalCases.some(c => c.riskLevel === 'imminent') && (
        <div className="bg-danger-50 border-2 border-danger-200 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 text-danger-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="font-medium text-danger-900">Imminent Risk Case Requires Attention</p>
              <p className="text-sm text-danger-700">There is 1 case with imminent risk level that requires immediate action.</p>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md" className="border-l-4 border-l-danger-500">
          <p className="text-sm text-secondary-500">Imminent Risk</p>
          <p className="text-2xl font-bold text-danger-600">{criticalCases.filter(c => c.riskLevel === 'imminent').length}</p>
        </Card>
        <Card padding="md" className="border-l-4 border-l-danger-400">
          <p className="text-sm text-secondary-500">High Risk</p>
          <p className="text-2xl font-bold text-danger-500">{criticalCases.filter(c => c.riskLevel === 'high').length}</p>
        </Card>
        <Card padding="md" className="border-l-4 border-l-warning-500">
          <p className="text-sm text-secondary-500">Medium Risk</p>
          <p className="text-2xl font-bold text-warning-600">{criticalCases.filter(c => c.riskLevel === 'medium').length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Active</p>
          <p className="text-2xl font-bold text-secondary-900">{criticalCases.length}</p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'imminent', 'high', 'medium', 'low'].map(f => (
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

      {/* Critical Cases List */}
      <Card>
        <CardHeader>
          <CardTitle>Active Critical Cases ({filteredCases.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredCases.map(critCase => {
              const risk = riskConfig[critCase.riskLevel as keyof typeof riskConfig];
              const status = statusConfig[critCase.status as keyof typeof statusConfig];
              return (
                <div key={critCase.id} className="p-6 hover:bg-secondary-50/50 transition-all duration-200">
                  <div className="flex items-start gap-4">
                    <div className={`w-3 h-3 rounded-full ${risk.color} mt-1.5 flex-shrink-0`} />
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-sm text-secondary-500">{critCase.id}</span>
                            <Badge variant={risk.variant}>Risk: {risk.label}</Badge>
                            <Badge variant={status.variant}>{status.label}</Badge>
                          </div>
                          <p className="font-medium text-secondary-900">{critCase.employee}</p>
                          <p className="text-sm text-secondary-500">
                            {critCase.account} • {critCase.category}
                          </p>
                          <TextLink href={`/dashboard/cases/${critCase.caseId}`} className="text-sm mt-1">
                            View Case: {critCase.caseId}
                          </TextLink>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/dashboard/critical-cases/${critCase.id}/assess`}>Assess</Link>
                          </Button>
                          {critCase.riskLevel === 'imminent' && (
                            <Button size="sm" variant="danger" onClick={() => handleTakeAction(critCase.id)}>
                              Take Action
                            </Button>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-6 mt-4 pt-4 border-t border-secondary-100 text-sm">
                        <div>
                          <span className="text-secondary-500">Reported: </span>
                          <span className="text-secondary-700">{critCase.reportedAt}</span>
                        </div>
                        <div>
                          <span className="text-secondary-500">By: </span>
                          <span className="text-secondary-700">{critCase.reportedBy}</span>
                        </div>
                        <div>
                          <span className="text-secondary-500">Next Follow-up: </span>
                          <span className="text-primary-600 font-medium">{critCase.nextFollowUp}</span>
                        </div>
                      </div>
                    </div>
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
