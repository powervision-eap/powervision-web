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
  Input,
  TextLink,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { hotlineService, type HotlineLog } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import type { PaginatedResponse } from '@/lib/api';

const riskConfig: Record<
  string,
  { label: string; variant: 'secondary' | 'success' | 'warning' | 'danger' }
> = {
  none: { label: 'No Risk', variant: 'secondary' },
  low: { label: 'Low', variant: 'success' },
  medium: { label: 'Medium', variant: 'warning' },
  high: { label: 'High', variant: 'danger' },
  critical: { label: 'Critical', variant: 'danger' },
};

export default function CallHistoryPage() {
  const [logs, setLogs] = useState<HotlineLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginatedResponse<HotlineLog>['meta'] | null>(null);
  const { addToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await hotlineService.list({ page, limit: 10 });
        if (!cancelled) {
          setLogs(response.data.data);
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
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [page]);

  const handleExport = () => {
    addToast({
      type: 'success',
      title: 'Export started',
      message: 'Call history is being exported to CSV.',
    });
  };

  const handleClearFilters = () => {
    addToast({
      type: 'info',
      title: 'Filters cleared',
      message: 'All filters have been reset.',
    });
  };

  const handleViewCall = (callId: string) => {
    addToast({
      type: 'info',
      title: 'Opening call details',
      message: `Loading call ${callId}...`,
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-32 animate-pulse rounded-2xl bg-secondary-100" />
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
        title="Call History"
        description="View and search past hotline calls"
        breadcrumbs={[{ label: 'Hotline', href: '/dashboard/hotline' }, { label: 'Call History' }]}
        actions={
          <Button variant="outline" size="sm" onClick={handleExport}>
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
        }
      />

      {/* Filters */}
      <Card>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            <Input label="Search" placeholder="Caller name or ID..." />
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Date Range
              </label>
              <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">Call Type</label>
              <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                <option value="">All Types</option>
                <option value="inquiry">Inquiry</option>
                <option value="crisis">Crisis</option>
                <option value="follow_up">Follow-up</option>
                <option value="referral">Referral</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">Account</label>
              <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                <option value="">All Accounts</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button variant="outline" className="w-full" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Call List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Calls ({meta?.total ?? logs.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-secondary-100">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                  Date/Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                  Caller
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                  Risk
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
              {logs.map((log) => {
                const risk = riskConfig[log.riskLevel] ?? riskConfig.none;
                return (
                  <tr key={log.id} className="transition-all duration-200 hover:bg-secondary-50/50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-secondary-900">
                        {new Date(log.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-secondary-500">
                        {new Date(log.createdAt).toLocaleTimeString()}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-secondary-900">{log.callerName}</p>
                      <p className="text-sm text-secondary-500">{log.callerPhone}</p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={log.callType === 'crisis' ? 'danger' : 'secondary'}>
                        {log.callType}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={risk?.variant}>{risk?.label}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          log.status === 'resolved'
                            ? 'success'
                            : log.status === 'escalated'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {log.status}
                      </Badge>
                      {log.caseId && (
                        <TextLink
                          href={`/dashboard/cases/${log.caseId}`}
                          className="mt-1 block text-xs"
                        >
                          {log.caseId.slice(0, 8)}
                        </TextLink>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-secondary-600">
                      {log.callDuration
                        ? `${Math.floor(log.callDuration / 60)}:${(log.callDuration % 60).toString().padStart(2, '0')}`
                        : '--:--'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleViewCall(log.id)}>
                        View
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-secondary-500">
            Page {meta.page} of {meta.totalPages} ({meta.total} total)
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
