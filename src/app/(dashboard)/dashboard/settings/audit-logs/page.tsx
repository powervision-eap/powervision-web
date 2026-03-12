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
import { RoleGuard } from '@/components/auth/RoleGuard';
import { useToast } from '@/stores/ui-store';
import { useAuthStore, ADMIN_ROLES } from '@/stores/auth-store';
import { auditLogsService, AuditLog } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

function formatAuditDetails(details: AuditLog['details']): string {
  if (!details) return '';
  const { oldValue, newValue } = details;
  const fmt = (v: unknown): string => {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object') return JSON.stringify(v);
    return String(v);
  };
  const old = fmt(oldValue);
  const nw = fmt(newValue);
  if (old !== '' && nw !== '') return `${old} → ${nw}`;
  if (nw !== '') return nw;
  if (old !== '') return `Removed: ${old}`;
  return '';
}

// All 19 audit action types from backend entity
const actionConfig = {
  CREATE: { label: 'Create', variant: 'success' as const },
  UPDATE: { label: 'Update', variant: 'info' as const },
  DELETE: { label: 'Delete', variant: 'danger' as const },
  VIEW: { label: 'View', variant: 'secondary' as const },
  LOGIN: { label: 'Login', variant: 'default' as const },
  LOGOUT: { label: 'Logout', variant: 'secondary' as const },
  LOGIN_MFA_REQUIRED: { label: 'MFA Required', variant: 'warning' as const },
  LOGIN_MFA_VERIFIED: { label: 'MFA Verified', variant: 'success' as const },
  LOGIN_ENTRA_ID: { label: 'Entra ID Login', variant: 'info' as const },
  PASSWORD_CHANGED: { label: 'Password Changed', variant: 'info' as const },
  INITIAL_PASSWORD_SET: { label: 'Password Set', variant: 'success' as const },
  PASSWORD_RESET_REQUESTED: { label: 'Reset Requested', variant: 'warning' as const },
  PASSWORD_RESET_COMPLETED: { label: 'Reset Completed', variant: 'success' as const },
  MOBILE_REGISTER: { label: 'Mobile Register', variant: 'info' as const },
  MOBILE_LOGIN: { label: 'Mobile Login', variant: 'default' as const },
  MOBILE_LOGIN_MFA_REQUIRED: { label: 'Mobile MFA', variant: 'warning' as const },
  USER_UNLOCKED: { label: 'User Unlocked', variant: 'success' as const },
  ACCOUNT_LOCKED: { label: 'Account Locked', variant: 'danger' as const },
  USER_REGISTERED: { label: 'Registered', variant: 'success' as const },
};

export default function AuditLogsPage() {
  const [actionFilter, setActionFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState('all');
  const { addToast } = useToast();
  const { isLoading: isAuthLoading } = useAuthStore();
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        setIsLoading(true);
        const params: Record<string, unknown> = { page, limit: 20 };

        // Add action filter
        if (actionFilter !== 'all') params.action = actionFilter;

        // Add date range filter
        if (dateRange !== 'all') {
          const now = new Date();
          let dateFrom: Date;

          switch (dateRange) {
            case 'today':
              dateFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate());
              break;
            case 'week':
              dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
              break;
            case 'month':
              dateFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
              break;
            default:
              dateFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          }

          params.dateFrom = dateFrom.toISOString();
          params.dateTo = now.toISOString();
        }

        const response = await auditLogsService.list(
          params as Parameters<typeof auditLogsService.list>[0],
        );
        if (!cancelled) {
          setAuditLogs(response.data.data);
          setTotalEntries(response.data.meta.total);
          setHasNext(response.data.meta.hasNext);
          setHasPrev(response.data.meta.hasPrev);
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
    }
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [page, actionFilter, dateRange]);

  const handleExport = async () => {
    try {
      setIsExporting(true);

      // Fetch ALL entries matching the active filters — not just the current page.
      // Cap at 10 000 rows to protect browser memory on very large datasets.
      const EXPORT_CAP = 10_000;
      const exportLimit = Math.min(totalEntries, EXPORT_CAP);

      const params: Record<string, unknown> = { page: 1, limit: exportLimit };
      if (actionFilter !== 'all') params.action = actionFilter;
      if (dateRange !== 'all') {
        const now = new Date();
        let dateFrom: Date;
        switch (dateRange) {
          case 'today':
            dateFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            break;
          case 'week':
            dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case 'month':
          default:
            dateFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        }
        params.dateFrom = dateFrom.toISOString();
        params.dateTo = now.toISOString();
      }

      const response = await auditLogsService.list(
        params as Parameters<typeof auditLogsService.list>[0],
      );
      const allLogs = response.data.data;

      const csv = [
        ['Timestamp', 'User', 'Action', 'Resource', 'Details', 'IP Address'],
        ...allLogs.map((log) => [
          new Date(log.createdAt).toLocaleString(),
          log.userName,
          log.action,
          `${log.resourceType}${log.resourceId ? ` (${log.resourceId})` : ''}`,
          formatAuditDetails(log.details),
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

      if (totalEntries > EXPORT_CAP) {
        addToast({
          type: 'warning',
          title: 'Export capped',
          message: `The first ${EXPORT_CAP.toLocaleString()} entries of ${totalEntries.toLocaleString()} have been exported. Please use filters to narrow the date range if you need to export additional records.`,
        });
      } else {
        addToast({
          type: 'success',
          title: 'Export completed',
          message: `${allLogs.length} audit log entries exported to CSV.`,
        });
      }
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

  // Wait for both auth user AND audit log data — avoids RoleGuard flashing "Access
  // Denied" if the data API resolves before fetchUser() completes.
  if (isAuthLoading || (isLoading && auditLogs.length === 0)) {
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
        ? formatAuditDetails(log.details).toLowerCase().includes(searchTerm.toLowerCase())
        : false);
    return matchesSearch;
  });

  return (
    <RoleGuard
      allowedRoles={ADMIN_ROLES}
      fallback={
        <div className="p-8 text-center">
          <p className="mb-4 text-danger-600">Access Denied</p>
          <p className="mb-4 text-secondary-600">
            You don&apos;t have permission to view audit logs.
          </p>
          <Button variant="outline" asChild>
            <Link href="/dashboard/settings">Back to Settings</Link>
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        <PageHeader
          title="Audit Logs"
          description="System activity and security audit trail"
          breadcrumbs={[
            { label: 'Settings', href: '/dashboard/settings' },
            { label: 'Audit Logs' },
          ]}
          actions={
            <Button variant="outline" onClick={handleExport} disabled={isExporting}>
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
                <div className="mt-1 flex items-center gap-1 text-xs text-amber-600">
                  <svg
                    className="h-4 w-4 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="font-medium">Searches within current page only</span>
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">Action</label>
                <select
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                  className="rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
                  <option value="all">All Actions</option>
                  <optgroup label="CRUD Operations">
                    <option value="CREATE">Create</option>
                    <option value="UPDATE">Update</option>
                    <option value="DELETE">Delete</option>
                    <option value="VIEW">View</option>
                  </optgroup>
                  <optgroup label="Authentication">
                    <option value="LOGIN">Login</option>
                    <option value="LOGOUT">Logout</option>
                    <option value="LOGIN_MFA_REQUIRED">MFA Required</option>
                    <option value="LOGIN_MFA_VERIFIED">MFA Verified</option>
                    <option value="LOGIN_ENTRA_ID">Entra ID Login</option>
                    <option value="MOBILE_LOGIN">Mobile Login</option>
                    <option value="MOBILE_LOGIN_MFA_REQUIRED">Mobile MFA</option>
                  </optgroup>
                  <optgroup label="Password Management">
                    <option value="PASSWORD_CHANGED">Password Changed</option>
                    <option value="INITIAL_PASSWORD_SET">Initial Password Set</option>
                    <option value="PASSWORD_RESET_REQUESTED">Reset Requested</option>
                    <option value="PASSWORD_RESET_COMPLETED">Reset Completed</option>
                  </optgroup>
                  <optgroup label="Account Management">
                    <option value="USER_REGISTERED">Registered</option>
                    <option value="USER_UNLOCKED">User Unlocked</option>
                    <option value="ACCOUNT_LOCKED">Account Locked</option>
                    <option value="MOBILE_REGISTER">Mobile Register</option>
                  </optgroup>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Date Range
                </label>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 30 Days</option>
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
                        <div>{new Date(log.createdAt).toLocaleString()}</div>
                        <div className="text-xs text-secondary-400">
                          {Intl.DateTimeFormat().resolvedOptions().timeZone}
                        </div>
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
                        {formatAuditDetails(log.details)}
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
    </RoleGuard>
  );
}
