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

const sessions = [
  {
    id: 'sess-1',
    date: 'Jan 26, 2024',
    time: '10:00 AM',
    duration: 60,
    employee: 'John Doe',
    caseId: 'CASE-001',
    type: 'Video',
    category: 'Regular Session',
    status: 'completed',
    notes: true,
  },
  {
    id: 'sess-2',
    date: 'Jan 25, 2024',
    time: '2:00 PM',
    duration: 60,
    employee: 'Alice Brown',
    caseId: 'CASE-005',
    type: 'Video',
    category: 'Follow-up',
    status: 'completed',
    notes: true,
  },
  {
    id: 'sess-3',
    date: 'Jan 24, 2024',
    time: '11:00 AM',
    duration: 60,
    employee: 'Tom Wilson',
    caseId: 'CASE-012',
    type: 'Phone',
    category: 'Regular Session',
    status: 'completed',
    notes: false,
  },
  {
    id: 'sess-4',
    date: 'Jan 23, 2024',
    time: '3:00 PM',
    duration: 60,
    employee: 'Mary Johnson',
    caseId: 'CASE-018',
    type: 'Video',
    category: 'Case Closing',
    status: 'completed',
    notes: true,
  },
  {
    id: 'sess-5',
    date: 'Jan 22, 2024',
    time: '10:00 AM',
    duration: 60,
    employee: 'John Doe',
    caseId: 'CASE-001',
    type: 'Video',
    category: 'Regular Session',
    status: 'no-show',
    notes: false,
  },
];

const statusConfig = {
  completed: { label: 'Completed', variant: 'success' as const },
  'no-show': { label: 'No Show', variant: 'danger' as const },
  cancelled: { label: 'Cancelled', variant: 'secondary' as const },
};

export default function SessionHistoryPage() {
  const [dateFilter, setDateFilter] = useState('month');

  const completedCount = sessions.filter(s => s.status === 'completed').length;
  const noShowCount = sessions.filter(s => s.status === 'no-show').length;
  const totalHours = sessions.filter(s => s.status === 'completed').reduce((acc, s) => acc + s.duration, 0) / 60;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Session History"
        description="View your completed sessions"
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: 'Session History' },
        ]}
        actions={
          <div className="flex gap-3">
            <Button variant="outline" size="sm">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export
            </Button>
            <Button size="sm" asChild>
              <TextLink href="/dashboard/providers/sessions/log">Log New Session</TextLink>
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Sessions</p>
          <p className="text-2xl font-bold text-secondary-900">{sessions.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Completed</p>
          <p className="text-2xl font-bold text-success-600">{completedCount}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">No Shows</p>
          <p className="text-2xl font-bold text-danger-600">{noShowCount}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Hours</p>
          <p className="text-2xl font-bold text-primary-600">{totalHours}h</p>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Date Range</label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Status</label>
              <select className="px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                <option value="">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="no-show">No Show</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Session Type</label>
              <select className="px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                <option value="">All Types</option>
                <option value="video">Video</option>
                <option value="phone">Phone</option>
                <option value="in-person">In-Person</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sessions List */}
      <Card>
        <CardHeader>
          <CardTitle>Sessions ({sessions.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-secondary-100">
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Date/Time</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Client</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Case</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Type</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Category</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Status</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Notes</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {sessions.map(session => {
                const status = statusConfig[session.status as keyof typeof statusConfig];
                return (
                  <tr key={session.id} className="hover:bg-secondary-50/50 transition-all duration-200">
                    <td className="px-6 py-4">
                      <p className="font-medium text-secondary-900">{session.date}</p>
                      <p className="text-sm text-secondary-500">{session.time} ({session.duration} min)</p>
                    </td>
                    <td className="px-6 py-4 text-secondary-900">{session.employee}</td>
                    <td className="px-6 py-4">
                      <TextLink href={`/dashboard/providers/cases/${session.caseId}`} className="font-mono text-sm">
                        {session.caseId}
                      </TextLink>
                    </td>
                    <td className="px-6 py-4 text-secondary-600">{session.type}</td>
                    <td className="px-6 py-4 text-secondary-600">{session.category}</td>
                    <td className="px-6 py-4">
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      {session.notes ? (
                        <Badge variant="success" size="sm">Complete</Badge>
                      ) : (
                        <Badge variant="warning" size="sm">Pending</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="sm">View</Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
