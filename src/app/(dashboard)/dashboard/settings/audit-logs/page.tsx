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
  PageHeader,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { auditLogsService, AuditLog } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

const actionConfig = {
  CREATE: { label: 'Create', variant: 'success' as const },
  UPDATE: { label: 'Update', variant: 'info' as const },
  DELETE: { label: 'Delete', variant: 'danger' as const },
  VIEW: { label: 'View', variant: 'secondary' as const },
  LOGIN: { label: 'Login', variant: 'default' as const },
  LOGOUT: { label: 'Logout', variant: 'secondary' as const },
  EXPORT: { label: 'Export', variant: 'warning' as const },
};

export default function AuditLogsPage() {
  const [actionFilter, setActionFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { addToast } = useToast();
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const params: Record<string, unknown> = { page, pageSize: 20 };
        if (actionFilter !== 'all') params.action = actionFilter;
        const response = await auditLogsService.list(
          params as Parameters<typeof auditLogsService.list>[0],
        );
        setAuditLogs(response.data.data);
        setTotalEntries(response.data.meta.total);
        setHasNext(response.data.meta.hasNext);
        setHasPrev(response.data.meta.hasPrev);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [page, actionFilter]);

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const csv = [
        ['Timestamp', 'User', 'Action', 'Resource', 'Details', 'IP Address'],
        ...auditLogs.map((log) => [
          new Date(log.createdAt).toLocaleString(),
          log.userName,
          log.action,
          `${log.resourceType}${log.resourceId ? ` (${log.resourceId})` : ''}`,
          log.details ? JSON.stringify(log.details) : '',
          log.ipAddress ?? '',
        ]),
      ]
        .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `audit-logs-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      addToast({
        type: 'success',
        title: 'Export completed',
        message: `${auditLogs.length} audit log entries exported to CSV.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Export failed',
        message: getErrorMessage(err),
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleNextPage = () => {
    if (hasNext) setPage((p) => p + 1);
  };

  const handlePrevPage = () => {
    if (hasPrev) setPage((p) => p - 1);
  };

  if (isLoading && auditLogs.length === 0) {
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

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch =
      searchTerm === '' ||
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.resourceType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.details
        ? JSON.stringify(log.details).toLowerCase().includes(searchTerm.toLowerCase())
        : false);
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="System activity and security audit trail"
        breadcrumbs={[{ label: 'Settings', href: '/dashboard/settings' }, { label: 'Audit Logs' }]}
        actions={
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={isExporting || auditLogs.length === 0}
          >
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            {isExporting ? 'Exporting...' : 'Export Logs'}
          </Button>
        }
      />

      {/* Filters */}
      <Card>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="min-w-[200px] flex-1">
              <label className="mb-2 block text-sm font-medium text-secondary-700">Search</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by user, resource, or details..."
                className="w-full rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">Action</label>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
              >
                <option value="all">All Actions</option>
                <option value="CREATE">Create</option>
                <option value="UPDATE">Update</option>
                <option value="DELETE">Delete</option>
                <option value="VIEW">View</option>
                <option value="LOGIN">Login</option>
                <option value="EXPORT">Export</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Date Range
              </label>
              <select className="rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Log ({filteredLogs.length} entries)</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[900px]">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                  Timestamp
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                  User
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                  Action
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                  Resource
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                  Details
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                  IP Address
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {filteredLogs.map((log) => {
                const action = actionConfig[
                  log.action.toUpperCase() as keyof typeof actionConfig
                ] ?? { label: log.action, variant: 'secondary' as const };
                return (
                  <tr key={log.id} className="hover:bg-secondary-50/50">
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-secondary-600">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-secondary-900">
                      {log.userName}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={action.variant}>{action.label}</Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-secondary-600">
                      <span className="font-medium">{log.resourceType}</span>
                      {log.resourceId && (
                        <span className="ml-1 text-secondary-400">({log.resourceId})</span>
                      )}
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-sm text-secondary-600">
                      {log.details ? JSON.stringify(log.details) : ''}
                    </td>
                    <td className="px-4 py-3 font-mono text-sm text-secondary-500">
                      {log.ipAddress ?? ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-secondary-500">
          Showing {(page - 1) * 20 + 1}-{Math.min(page * 20, totalEntries)} of{' '}
          {totalEntries.toLocaleString()} entries
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={!hasPrev} onClick={handlePrevPage}>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={!hasNext} onClick={handleNextPage}>
            Next
          </Button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-start">
        <Button variant="outline" asChild>
          <Link href="/dashboard/settings">Back to Settings</Link>
        </Button>
      </div>
    </div>
  );
}
