'use client';

import { useState, useEffect } from 'react';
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
import { sessionsService, Session } from '@/lib/services';
import { getErrorMessage, PaginatedResponse } from '@/lib/api';

const statusConfig: Record<
  string,
  { label: string; variant: 'success' | 'danger' | 'secondary' | 'warning' | 'info' }
> = {
  completed: { label: 'Completed', variant: 'success' },
  no_show: { label: 'No Show', variant: 'danger' },
  cancelled: { label: 'Cancelled', variant: 'secondary' },
  scheduled: { label: 'Scheduled', variant: 'info' },
  unscheduled: { label: 'Unscheduled', variant: 'warning' },
};

const modeLabels: Record<string, string> = {
  face_to_face: 'In-Person',
  video: 'Video',
  phone: 'Phone',
  chat: 'Chat',
};

export default function SessionHistoryPage() {
  const [dateFilter, setDateFilter] = useState('month');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginatedResponse<Session>['meta'] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchSessions = async () => {
      try {
        setIsLoading(true);
        const response = await sessionsService.list({ page, limit: 20 });
        if (!cancelled) {
          setSessions(response.data.data);
          setMeta(response.data.meta);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };
    void fetchSessions();
    return () => {
      cancelled = true;
    };
  }, [page]);

  const completedCount = sessions.filter((s) => s.status === 'completed').length;
  const noShowCount = sessions.filter((s) => s.status === 'no_show').length;
  const totalHours =
    sessions
      .filter((s) => s.status === 'completed' && s.duration)
      .reduce((acc, s) => acc + (s.duration ?? 0), 0) / 60;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-secondary-100" />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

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
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Sessions</p>
          <p className="text-2xl font-bold text-secondary-900">{meta?.total ?? sessions.length}</p>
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
          <p className="text-2xl font-bold text-primary-600">{totalHours.toFixed(1)}h</p>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Date Range
              </label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">Status</label>
              <select className="rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                <option value="">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="no_show">No Show</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Session Type
              </label>
              <select className="rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                <option value="">All Types</option>
                <option value="video">Video</option>
                <option value="phone">Phone</option>
                <option value="face_to_face">In-Person</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sessions List */}
      <Card>
        <CardHeader>
          <CardTitle>Sessions ({meta?.total ?? sessions.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-secondary-100">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                  Date/Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                  Session #
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                  Case
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                  Mode
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                  Duration
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase text-secondary-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {sessions.length > 0 ? (
                sessions.map((session) => {
                  const status = statusConfig[session.status] ?? statusConfig.scheduled;
                  return (
                    <tr
                      key={session.id}
                      className="transition-all duration-200 hover:bg-secondary-50/50"
                    >
                      <td className="px-6 py-4">
                        <p className="font-medium text-secondary-900">
                          {session.scheduledDate
                            ? new Date(session.scheduledDate).toLocaleDateString()
                            : 'Not scheduled'}
                        </p>
                        <p className="text-sm text-secondary-500">{session.scheduledTime ?? '-'}</p>
                      </td>
                      <td className="px-6 py-4 text-secondary-900">#{session.sessionNumber}</td>
                      <td className="px-6 py-4">
                        <TextLink
                          href={`/dashboard/providers/cases/${session.caseId}`}
                          className="font-mono text-sm"
                        >
                          {session.caseId}
                        </TextLink>
                      </td>
                      <td className="px-6 py-4 text-secondary-600">{session.type}</td>
                      <td className="px-6 py-4 text-secondary-600">
                        {modeLabels[session.mode] ?? session.mode}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={status?.variant}>{status?.label}</Badge>
                      </td>
                      <td className="px-6 py-4 text-secondary-600">
                        {session.duration ? `${session.duration} min` : '-'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-secondary-500">
                    No sessions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-secondary-500">
            Showing {sessions.length} of {meta.total} sessions
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!meta.hasPrev}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!meta.hasNext}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
