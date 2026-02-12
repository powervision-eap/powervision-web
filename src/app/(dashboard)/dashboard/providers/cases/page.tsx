'use client';

import { useState } from 'react';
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

const cases = [
  {
    id: 'CASE-001',
    employee: 'John Doe',
    account: 'Acme Corporation',
    type: 'Counseling',
    status: 'active',
    priority: 'medium',
    sessionsCompleted: 3,
    sessionsAuthorized: 12,
    lastSession: 'Jan 26, 2024',
    nextSession: 'Jan 30, 2024',
    createdAt: 'Jan 15, 2024',
  },
  {
    id: 'CASE-005',
    employee: 'Alice Brown',
    account: 'Globex Industries',
    type: 'Anxiety & Depression',
    status: 'active',
    priority: 'high',
    sessionsCompleted: 5,
    sessionsAuthorized: 12,
    lastSession: 'Jan 25, 2024',
    nextSession: 'Jan 29, 2024',
    createdAt: 'Dec 10, 2023',
  },
  {
    id: 'CASE-012',
    employee: 'Tom Wilson',
    account: 'Initech',
    type: 'Trauma & PTSD',
    status: 'active',
    priority: 'high',
    sessionsCompleted: 2,
    sessionsAuthorized: 12,
    lastSession: 'Jan 24, 2024',
    nextSession: 'Jan 31, 2024',
    createdAt: 'Jan 10, 2024',
  },
  {
    id: 'CASE-018',
    employee: 'Mary Johnson',
    account: 'Acme Corporation',
    type: 'Career Counseling',
    status: 'closing',
    priority: 'low',
    sessionsCompleted: 6,
    sessionsAuthorized: 6,
    lastSession: 'Jan 23, 2024',
    nextSession: null,
    createdAt: 'Nov 15, 2023',
  },
];

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  closing: { label: 'Closing', variant: 'warning' as const },
  closed: { label: 'Closed', variant: 'secondary' as const },
};

const priorityConfig = {
  high: { label: 'High', variant: 'danger' as const },
  medium: { label: 'Medium', variant: 'warning' as const },
  low: { label: 'Low', variant: 'secondary' as const },
};

export default function ProviderCasesPage() {
  const [filter, setFilter] = useState('active');

  const filteredCases = filter === 'all'
    ? cases
    : cases.filter(c => c.status === filter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Cases"
        description="Manage your assigned cases"
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: 'My Cases' },
        ]}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active Cases</p>
          <p className="text-2xl font-bold text-secondary-900">{cases.filter(c => c.status === 'active').length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">High Priority</p>
          <p className="text-2xl font-bold text-danger-600">{cases.filter(c => c.priority === 'high').length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Sessions This Week</p>
          <p className="text-2xl font-bold text-primary-600">8</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Pending Notes</p>
          <p className="text-2xl font-bold text-warning-600">2</p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'active', 'closing', 'closed'].map(f => (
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

      {/* Cases List */}
      <Card>
        <CardHeader>
          <CardTitle>Cases ({filteredCases.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredCases.map(caseItem => {
              const status = statusConfig[caseItem.status as keyof typeof statusConfig];
              const priority = priorityConfig[caseItem.priority as keyof typeof priorityConfig];
              return (
                <div key={caseItem.id} className="p-6 hover:bg-secondary-50/50 transition-all duration-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <TextLink href={`/dashboard/providers/cases/${caseItem.id}`} className="font-mono font-medium">
                          {caseItem.id}
                        </TextLink>
                        <Badge variant={status.variant}>{status.label}</Badge>
                        <Badge variant={priority.variant}>Priority: {priority.label}</Badge>
                      </div>
                      <p className="font-medium text-secondary-900">{caseItem.employee}</p>
                      <p className="text-sm text-secondary-500">{caseItem.account} • {caseItem.type}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-secondary-500">Sessions</p>
                      <p className="font-medium text-secondary-900">
                        {caseItem.sessionsCompleted} / {caseItem.sessionsAuthorized}
                      </p>
                      <div className="w-24 h-2 bg-secondary-100 rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full bg-primary-500 rounded-full"
                          style={{ width: `${(caseItem.sessionsCompleted / caseItem.sessionsAuthorized) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-secondary-100">
                    <div className="flex items-center gap-6 text-sm">
                      <div>
                        <span className="text-secondary-500">Last Session: </span>
                        <span className="text-secondary-700">{caseItem.lastSession}</span>
                      </div>
                      {caseItem.nextSession && (
                        <div>
                          <span className="text-secondary-500">Next Session: </span>
                          <span className="text-primary-600 font-medium">{caseItem.nextSession}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <TextLink href={`/dashboard/providers/cases/${caseItem.id}/notes`}>Notes</TextLink>
                      </Button>
                      <Button size="sm" asChild>
                        <TextLink href={`/dashboard/providers/sessions/log?case=${caseItem.id}`}>Log Session</TextLink>
                      </Button>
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
