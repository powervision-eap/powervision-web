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
  Avatar,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  CardLink,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { cn } from '@/lib/cn';
import { hotlineService, type HotlineLog } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { formatRefValue, useModulePermissions } from '@/hooks';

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
  danger: { bg: 'bg-danger-50', text: 'text-danger-600', icon: 'bg-danger-100 text-danger-600' },
};

const priorityColors: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'secondary'> = {
  none: 'secondary',
  low: 'secondary',
  medium: 'info',
  high: 'warning',
  critical: 'danger',
};

export default function HotlinePage() {
  // TC-7.2: Gate action buttons by granular module permissions
  const { canCreate } = useModulePermissions('hotline_portal');
  const [logs, setLogs] = useState<HotlineLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await hotlineService.list({ page: 1, limit: 20 });
        if (!cancelled) {
          setLogs(response.data.data);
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

  const pendingLogs = logs.filter((l) => l.status === 'pending' || l.status === 'open');
  const activeLogs = logs.filter((l) => l.status === 'escalated');
  const resolvedLogs = logs.filter((l) => l.status === 'resolved');

  const stats = [
    {
      label: 'Pending',
      value: pendingLogs.length,
      change: '',
      changeType: 'positive' as const,
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
          />
        </svg>
      ),
      color: 'info',
    },
    {
      label: 'Escalated',
      value: activeLogs.length,
      change: '',
      changeType: 'positive' as const,
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"
          />
        </svg>
      ),
      color: 'primary',
    },
    {
      label: 'Resolved Today',
      value: resolvedLogs.length,
      change: '',
      changeType: 'positive' as const,
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      color: 'success',
    },
    {
      label: 'Total Calls',
      value: logs.length,
      change: '',
      changeType: 'positive' as const,
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      color: 'danger',
    },
  ];

  const handleTakeCall = (callId?: string) => {
    addToast({
      type: 'success',
      title: 'Call Connected',
      message: callId ? `Connected to ${callId}` : 'Taking next call in queue...',
    });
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
          <h1 className="text-2xl font-bold sm:text-3xl">Hotline</h1>
          <p className="mt-1 text-secondary-500">EAP call intake and management</p>
        </div>
        <div className="flex gap-3">
          {canCreate && (
            <Button variant="outline" size="md" asChild>
              <Link href="/dashboard/hotline/call-log">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Log Call
              </Link>
            </Button>
          )}
          {canCreate && (
            <Button size="md" onClick={() => handleTakeCall()}>
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              Take Next Call
            </Button>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {stats.map((stat) => {
          const colors = colorStyles[stat.color] ?? colorStyles.primary;
          return (
            <CardLink key={stat.label} href="/dashboard/hotline/call-history" padding="md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary-500 transition-colors group-hover:text-secondary-700">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-secondary-900">{stat.value}</p>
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
        {/* Recent Calls */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Recent Calls
              <Badge variant="warning" size="sm">
                {pendingLogs.length} pending
              </Badge>
            </CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Caller</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.slice(0, 7).map((log) => (
                <TableRow key={log.id} isClickable>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar name={log.callerName} size="sm" />
                      <div>
                        <p className="font-medium text-secondary-900">{log.callerName}</p>
                        <p className="text-xs text-secondary-500">{log.callerPhone}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-secondary-600">
                    {formatRefValue(log.callType)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={priorityColors[log.riskLevel] ?? 'secondary'} size="sm" dot>
                      {log.riskLevel}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        log.status === 'resolved'
                          ? 'success'
                          : log.status === 'escalated'
                            ? 'danger'
                            : 'warning'
                      }
                      size="sm"
                    >
                      {log.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="xs" onClick={() => handleTakeCall(log.id)}>
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        {/* Active/Escalated Calls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Escalated
              <Badge variant="info" size="sm">
                {activeLogs.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {activeLogs.length === 0 ? (
                <div className="px-6 py-8 text-center text-secondary-500">No escalated calls</div>
              ) : (
                activeLogs.slice(0, 5).map((log) => (
                  <div
                    key={log.id}
                    className="px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
                  >
                    <div className="mb-2 flex items-center gap-3">
                      <Avatar name={log.callerName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-secondary-900">{log.callerName}</p>
                        <p className="text-xs text-secondary-500">{log.summary}</p>
                      </div>
                      <Badge variant="danger" size="sm">
                        Escalated
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-secondary-500">
                      <span>{formatRefValue(log.callType)}</span>
                      <span>{new Date(log.createdAt).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))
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
                href="/dashboard/cases/new"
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
                  Create Case
                </span>
              </CardLink>
            )}
            <CardLink
              href="/dashboard/scheduling"
              padding="md"
              className="flex flex-col items-center gap-3 hover:bg-primary-50/30"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-info-200 bg-info-50 text-info-600 transition-all duration-200 group-hover:scale-110">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <span className="text-sm font-semibold text-secondary-700 transition-colors group-hover:text-secondary-900">
                Schedule
              </span>
            </CardLink>
            <CardLink
              href="/dashboard/providers"
              padding="md"
              className="flex flex-col items-center gap-3 hover:bg-primary-50/30"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-violet-200 bg-violet-50 text-violet-600 transition-all duration-200 group-hover:scale-110">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
              <span className="text-sm font-semibold text-secondary-700 transition-colors group-hover:text-secondary-900">
                Find Provider
              </span>
            </CardLink>
            <CardLink
              href="/dashboard/hotline/search"
              padding="md"
              className="flex flex-col items-center gap-3 hover:bg-primary-50/30"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-warning-200 bg-warning-50 text-warning-600 transition-all duration-200 group-hover:scale-110">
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
                Search Employee
              </span>
            </CardLink>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
