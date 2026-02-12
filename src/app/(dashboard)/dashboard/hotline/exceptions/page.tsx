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
import { useToast } from '@/stores/ui-store';

const exceptions = [
  {
    id: 'exc-1',
    type: 'Session Limit Exceeded',
    employee: 'John Doe',
    employeeId: 'EMP-001234',
    account: 'Acme Corporation',
    details: 'Employee has used 12/12 sessions, requesting additional sessions',
    requestedBy: 'Sarah Admin',
    requestedAt: 'Jan 29, 2024 10:30 AM',
    status: 'pending',
    caseId: 'CASE-001',
  },
  {
    id: 'exc-2',
    type: 'Eligibility Override',
    employee: 'Jane Smith',
    employeeId: 'EMP-002345',
    account: 'Globex Industries',
    details: 'Employee terminated but requesting continuation of services',
    requestedBy: 'Mike Johnson',
    requestedAt: 'Jan 28, 2024 3:15 PM',
    status: 'pending',
    caseId: 'CASE-045',
  },
  {
    id: 'exc-3',
    type: 'Anonymous Caller',
    employee: 'Anonymous',
    employeeId: null,
    account: 'Unknown',
    details: 'Caller refused to identify, claims to be from covered account',
    requestedBy: 'Sarah Admin',
    requestedAt: 'Jan 28, 2024 11:00 AM',
    status: 'pending',
    caseId: null,
  },
  {
    id: 'exc-4',
    type: 'Service Not Covered',
    employee: 'Bob Wilson',
    employeeId: 'EMP-003456',
    account: 'Initech',
    details: 'Requesting legal consultation, service not included in contract',
    requestedBy: 'Mike Johnson',
    requestedAt: 'Jan 27, 2024 4:45 PM',
    status: 'approved',
    caseId: null,
    resolvedBy: 'Admin Manager',
    resolvedAt: 'Jan 28, 2024 9:00 AM',
  },
];

const statusConfig = {
  pending: { label: 'Pending', variant: 'warning' as const },
  approved: { label: 'Approved', variant: 'success' as const },
  denied: { label: 'Denied', variant: 'danger' as const },
};

const typeConfig: Record<string, { variant: 'danger' | 'warning' | 'info' | 'secondary' }> = {
  'Session Limit Exceeded': { variant: 'warning' },
  'Eligibility Override': { variant: 'danger' },
  'Anonymous Caller': { variant: 'info' },
  'Service Not Covered': { variant: 'secondary' },
};

export default function ExceptionsPage() {
  const [filter, setFilter] = useState('all');
  const { addToast } = useToast();

  const filteredExceptions = filter === 'all'
    ? exceptions
    : exceptions.filter(e => e.status === filter);

  const handleExport = () => {
    addToast({
      type: 'success',
      title: 'Export started',
      message: 'Exceptions report is being exported to CSV.',
    });
  };

  const handleApprove = (employee: string) => {
    addToast({
      type: 'success',
      title: 'Exception approved',
      message: `Exception for ${employee} has been approved.`,
    });
  };

  const handleDeny = (employee: string) => {
    addToast({
      type: 'warning',
      title: 'Exception denied',
      message: `Exception for ${employee} has been denied.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exception Reports"
        description="Review and manage service exceptions"
        breadcrumbs={[
          { label: 'Hotline', href: '/dashboard/hotline' },
          { label: 'Exceptions' },
        ]}
        actions={
          <Button variant="outline" size="sm" onClick={handleExport}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Exceptions</p>
          <p className="text-2xl font-bold text-secondary-900">{exceptions.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Pending Review</p>
          <p className="text-2xl font-bold text-warning-600">{exceptions.filter(e => e.status === 'pending').length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Approved</p>
          <p className="text-2xl font-bold text-success-600">{exceptions.filter(e => e.status === 'approved').length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Denied</p>
          <p className="text-2xl font-bold text-danger-600">{exceptions.filter(e => e.status === 'denied').length}</p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'pending', 'approved', 'denied'].map(f => (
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

      {/* Exceptions List */}
      <Card>
        <CardHeader>
          <CardTitle>Exceptions ({filteredExceptions.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredExceptions.map(exception => {
              const status = statusConfig[exception.status as keyof typeof statusConfig];
              const type = typeConfig[exception.type] || { variant: 'secondary' as const };
              return (
                <div key={exception.id} className="p-6 hover:bg-secondary-50/50 transition-all duration-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={type.variant}>{exception.type}</Badge>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </div>
                      <p className="font-medium text-secondary-900">{exception.employee}</p>
                      <p className="text-sm text-secondary-500">
                        {exception.account}
                        {exception.employeeId && ` • ${exception.employeeId}`}
                      </p>
                      <p className="text-secondary-700 mt-2">{exception.details}</p>
                      <div className="flex items-center gap-4 mt-3 text-sm text-secondary-500">
                        <span>Requested by {exception.requestedBy}</span>
                        <span>{exception.requestedAt}</span>
                        {exception.caseId && (
                          <TextLink href={`/dashboard/cases/${exception.caseId}`}>
                            {exception.caseId}
                          </TextLink>
                        )}
                      </div>
                      {exception.status !== 'pending' && (
                        <p className="text-sm text-secondary-400 mt-2">
                          Resolved by {exception.resolvedBy} on {exception.resolvedAt}
                        </p>
                      )}
                    </div>
                    {exception.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="text-danger-600 border-danger-200 hover:bg-danger-50" onClick={() => handleDeny(exception.employee)}>
                          Deny
                        </Button>
                        <Button size="sm" onClick={() => handleApprove(exception.employee)}>Approve</Button>
                      </div>
                    )}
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
