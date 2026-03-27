'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  Avatar,
  CardLink,
  TextLink,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { sessionsService, Session } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { formatRefValue } from '@/hooks';
import { useModulePermissions } from '@/hooks/usePermission';

const colorStyles: Record<string, { bg: string; text: string; icon: string }> = {
  primary: {
    bg: 'bg-primary-50',
    text: 'text-primary-600',
    icon: 'bg-primary-100 text-primary-600',
  },
  info: { bg: 'bg-info-50', text: 'text-info-600', icon: 'bg-info-100 text-info-600' },
  success: {
    bg: 'bg-success-50',
    text: 'text-success-600',
    icon: 'bg-success-100 text-success-600',
  },
  warning: {
    bg: 'bg-warning-50',
    text: 'text-warning-600',
    icon: 'bg-warning-100 text-warning-600',
  },
  danger: { bg: 'bg-danger-50', text: 'text-danger-600', icon: 'bg-danger-100 text-danger-600' },
};

const statusStyles: Record<
  string,
  { color: 'success' | 'info' | 'secondary' | 'warning' | 'danger'; label: string }
> = {
  completed: { color: 'success', label: 'Completed' },
  scheduled: { color: 'info', label: 'Scheduled' },
  unscheduled: { color: 'warning', label: 'Unscheduled' },
  cancelled: { color: 'danger', label: 'Cancelled' },
  no_show: { color: 'warning', label: 'No Show' },
};

const stats = [
  {
    label: "Today's Sessions",
    valueKey: 'today' as const,
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
    color: 'primary',
  },
  {
    label: 'Total Sessions',
    valueKey: 'total' as const,
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    ),
    color: 'info',
  },
  {
    label: 'Cancelled',
    valueKey: 'cancelled' as const,
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    ),
    color: 'warning',
  },
  {
    label: 'No-Shows',
    valueKey: 'noShow' as const,
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    color: 'danger',
  },
];

export default function SchedulingPage() {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [unscheduled, setUnscheduled] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { canCreate } = useModulePermissions('scheduler_portal');

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [sessionsRes, unscheduledRes] = await Promise.all([
          sessionsService.list({ page: 1, limit: 20 }),
          sessionsService.getUnscheduled({ page: 1, limit: 10 }),
        ]);
        if (!cancelled) {
          setSessions(sessionsRes.data.data);
          setUnscheduled(unscheduledRes.data.data);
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
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  const today = new Date().toISOString().split('T')[0] || '';
  const todaySessions = sessions.filter((s) => s.scheduledDate?.startsWith(today));
  const cancelledCount = sessions.filter((s) => s.status === 'cancelled').length;
  const noShowCount = sessions.filter((s) => s.status === 'no_show').length;

  const getStatValue = (key: string) => {
    switch (key) {
      case 'today':
        return todaySessions.length;
      case 'total':
        return sessions.length;
      case 'cancelled':
        return cancelledCount;
      case 'noShow':
        return noShowCount;
      default:
        return 0;
    }
  };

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
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Scheduling</h1>
          <p className="mt-1 text-secondary-500">Manage appointments and sessions</p>
        </div>
        <div className="flex gap-3">
          <div className="flex rounded-xl border-2 border-secondary-200 bg-ivory p-1">
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200',
                viewMode === 'list'
                  ? 'bg-primary-600 text-ivory shadow-sm'
                  : 'text-secondary-600 hover:text-secondary-900',
              )}
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 10h16M4 14h16M4 18h16"
                />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200',
                viewMode === 'calendar'
                  ? 'bg-primary-600 text-ivory shadow-sm'
                  : 'text-secondary-600 hover:text-secondary-900',
              )}
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </button>
          </div>
          {canCreate && (
            <Button size="md" asChild>
              <Link href="/dashboard/scheduling/new">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                New Appointment
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {stats.map((stat) => {
          const colors = colorStyles[stat.color] ?? colorStyles.primary;
          return (
            <CardLink key={stat.label} href="/dashboard/scheduling" padding="md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary-500 transition-colors group-hover:text-secondary-700">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-secondary-900">
                    {getStatValue(stat.valueKey)}
                  </p>
                </div>
                <div
                  className={cn(
                    'rounded-xl p-3 transition-transform duration-200 group-hover:scale-110',
                    colors?.icon,
                  )}
                >
                  {stat.icon}
                </div>
              </div>
            </CardLink>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Today's Schedule */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Today&apos;s Schedule</CardTitle>
              <p className="mt-1 text-sm text-secondary-500">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
            <TextLink href="/dashboard/scheduling?view=today" variant="arrow">
              View all
            </TextLink>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {sessions.length > 0 ? (
                sessions.slice(0, 7).map((session) => {
                  const status = statusStyles[session.status] ?? statusStyles.unscheduled;
                  return (
                    <div
                      key={session.id}
                      className={cn(
                        'flex items-center gap-4 px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50',
                        session.status === 'scheduled' &&
                          'border-l-4 border-info-500 bg-info-50/30',
                      )}
                    >
                      <div className="w-20 flex-shrink-0 text-center">
                        <p className="font-semibold text-secondary-900">
                          {session.scheduledTime ?? '--:--'}
                        </p>
                        <p className="text-xs text-secondary-500">
                          {session.duration ? `${session.duration} min` : '-'}
                        </p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3">
                          <Avatar name={session.caseId} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-secondary-900">
                              Case: {session.caseId}
                            </p>
                            <p className="truncate text-sm text-secondary-500">
                              Provider: {session.providerId ?? 'Unassigned'}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="hidden sm:block">
                        <p className="text-sm text-secondary-600">
                          {formatRefValue(session.type ?? '')}
                        </p>
                      </div>
                      <Badge variant={status?.color ?? 'secondary'} size="sm" dot>
                        {status?.label ?? 'Unknown'}
                      </Badge>
                    </div>
                  );
                })
              ) : (
                <div className="px-6 py-8 text-center text-secondary-500">No sessions found</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Unscheduled Sessions */}
        <Card>
          <CardHeader>
            <CardTitle>Needs Scheduling</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {unscheduled.length > 0 ? (
                unscheduled.map((session) => (
                  <div
                    key={session.id}
                    className="px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <p className="font-semibold text-secondary-900">Case: {session.caseId}</p>
                      <Badge variant="warning" size="sm">
                        Unscheduled
                      </Badge>
                    </div>
                    <p className="text-sm text-secondary-500">
                      {formatRefValue(session.type ?? '')} - {formatRefValue(session.mode ?? '')}
                    </p>
                    <p className="mt-1 text-xs text-secondary-400">
                      Created: {new Date(session.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))
              ) : (
                <div className="px-6 py-8 text-center text-secondary-500">
                  No unscheduled sessions
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {canCreate && (
              <CardLink
                href="/dashboard/scheduling/new"
                padding="md"
                className="flex flex-col items-center gap-3 hover:bg-primary-50/30"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-success-200 bg-success-50 text-success-600 transition-all duration-200 group-hover:scale-110">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                </div>
                <span className="text-sm font-semibold text-secondary-700 transition-colors group-hover:text-secondary-900">
                  New Appointment
                </span>
              </CardLink>
            )}
            <CardLink
              href="/dashboard/providers?availability=available"
              padding="md"
              className="flex flex-col items-center gap-3 hover:bg-primary-50/30"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-info-200 bg-info-50 text-info-600 transition-all duration-200 group-hover:scale-110">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <span className="text-sm font-semibold text-secondary-700 transition-colors group-hover:text-secondary-900">
                Find Available
              </span>
            </CardLink>
            <CardLink
              href="/dashboard/scheduling/assign"
              padding="md"
              className="flex flex-col items-center gap-3 hover:bg-primary-50/30"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-warning-200 bg-warning-50 text-warning-600 transition-all duration-200 group-hover:scale-110">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </div>
              <span className="text-sm font-semibold text-secondary-700 transition-colors group-hover:text-secondary-900">
                Assign Cases
              </span>
            </CardLink>
            <CardLink
              href="/dashboard/reports?type=scheduling"
              padding="md"
              className="flex flex-col items-center gap-3 hover:bg-primary-50/30"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-violet-200 bg-violet-50 text-violet-600 transition-all duration-200 group-hover:scale-110">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <span className="text-sm font-semibold text-secondary-700 transition-colors group-hover:text-secondary-900">
                View Reports
              </span>
            </CardLink>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
