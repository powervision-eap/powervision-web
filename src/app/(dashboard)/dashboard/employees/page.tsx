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
  TextLink,
  Input,
  NativeSelectField,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';
import { employeesService, accountsService, Employee } from '@/lib/services';
import type { Account } from '@/lib/services/accounts';
import { getErrorMessage, PaginatedResponse } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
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
};

const statusColors: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'secondary'> = {
  active: 'success', // Green - employee is active
  pending: 'warning', // Yellow - awaiting activation
  inactive: 'info', // Blue - temporarily inactive
  separated: 'danger', // Red - no longer with company
};

export default function EmployeesPage() {
  const { addToast } = useToast();
  const { user } = useAuthStore();
  // TC-7.2: Gate action buttons by granular module permissions
  const { canCreate } = useModulePermissions('employee_bulk_upload');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginatedResponse<Employee>['meta'] | null>(null);
  const [search, setSearch] = useState('');
  const [sendingCredentials, setSendingCredentials] = useState<string | null>(null);
  const [credentialCooldowns, setCredentialCooldowns] = useState<Record<string, number>>({});

  const isAdminUser = user?.roleEntity?.adminAccess === true;
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountFilter, setAccountFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Tick down credential cooldowns every second
  useEffect(() => {
    const hasActive = Object.values(credentialCooldowns).some((v) => v > 0);
    if (!hasActive) return;
    const timer = setInterval(() => {
      setCredentialCooldowns((prev) => {
        const next: Record<string, number> = {};
        for (const [k, v] of Object.entries(prev)) {
          if (v > 1) next[k] = v - 1;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [credentialCooldowns]);

  useEffect(() => {
    if (!isAdminUser) return;
    let cancelled = false;
    const fetchAccounts = async () => {
      try {
        const res = await accountsService.list({ limit: 200 });
        if (!cancelled) setAccounts(res.data.data);
      } catch {
        // silently fail — filter stays hidden
      }
    };
    void fetchAccounts();
    return () => {
      cancelled = true;
    };
  }, [isAdminUser]);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await employeesService.list({
          page,
          limit: 10,
          search: search || undefined,
          accountId: accountFilter || undefined,
          status: statusFilter || undefined,
        });
        if (!cancelled) {
          setEmployees(response.data.data);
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
  }, [page, search, accountFilter, statusFilter]);

  const handleSendCredentials = async (id: string, name: string) => {
    if ((credentialCooldowns[id] ?? 0) > 0) return;
    setSendingCredentials(id);
    try {
      await employeesService.sendCredentials(id);
      setCredentialCooldowns((prev) => ({ ...prev, [id]: 60 }));
      addToast({
        type: 'success',
        title: 'Credentials sent',
        message: `Welcome email queued for ${name}.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to send',
        message: getErrorMessage(err),
      });
    } finally {
      setSendingCredentials(null);
    }
  };

  const totalEmployees = meta?.total ?? 0;
  const activeEmployees = employees.filter((e) => e.status === 'active').length;
  const separatedEmployees = employees.filter((e) => e.status === 'separated').length;

  const stats = [
    {
      label: 'Total Employees',
      value: totalEmployees.toLocaleString(),
      change: '',
      changeType: 'positive' as const,
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
      ),
      color: 'primary',
    },
    {
      label: 'Active',
      value: activeEmployees,
      change: '',
      changeType: 'positive' as const,
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
      color: 'info',
    },
    {
      label: 'Separated',
      value: separatedEmployees,
      change: '',
      changeType: 'positive' as const,
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM21 12h-6"
          />
        </svg>
      ),
      color: 'warning',
    },
    {
      label: 'Current Page',
      value: `${meta?.totalPages ? page : 1}/${meta?.totalPages || 1}`,
      change: '',
      changeType: 'positive' as const,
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
      color: 'success',
    },
  ];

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
          <h1 className="text-2xl font-bold sm:text-3xl">Employees</h1>
          <p className="mt-1 text-secondary-500">Employee directory linked to company accounts</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="md" asChild>
            <Link href="/dashboard/employees/bulk-upload">
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                />
              </svg>
              Import
            </Link>
          </Button>
          <Button variant="outline" size="md" asChild>
            <Link href="/dashboard/employees/export">
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Export
            </Link>
          </Button>
          {canCreate && (
            <Button size="md" asChild>
              <Link href="/dashboard/employees/new">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Add Employee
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
            <CardLink key={stat.label} href="/dashboard/employees" padding="md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary-500 transition-colors group-hover:text-secondary-700">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-secondary-900">{stat.value}</p>
                  {stat.change && (
                    <p
                      className={cn(
                        'mt-1 text-sm font-semibold',
                        stat.changeType === 'positive' ? 'text-success-600' : 'text-danger-600',
                      )}
                    >
                      {stat.change}
                    </p>
                  )}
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

      {/* Search */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex-1">
              <Input
                placeholder="Search by name, email, or employee ID..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                icon={
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                }
              />
            </div>
            {isAdminUser && accounts.length > 0 && (
              <div className="min-w-[200px]">
                <NativeSelectField
                  label="Company"
                  className="w-full"
                  value={accountFilter}
                  onChange={(e) => {
                    setAccountFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All Companies</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </NativeSelectField>
              </div>
            )}
            <div className="min-w-[160px]">
              <NativeSelectField
                label="Status"
                className="w-full"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="inactive">Inactive</option>
                <option value="separated">Separated</option>
              </NativeSelectField>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Employees Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Employees</CardTitle>
          <span className="text-sm text-secondary-500">{meta?.total ?? 0} employees</span>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Location</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.map((employee) => (
              <TableRow key={employee.id} isClickable>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar name={`${employee.firstName} ${employee.lastName}`} size="md" />
                    <div>
                      <TextLink
                        href={`/dashboard/employees/${employee.id}`}
                        className="font-medium"
                      >
                        {employee.firstName} {employee.lastName}
                      </TextLink>
                      <p className="text-xs text-secondary-500">{employee.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-secondary-700">{employee.department || 'N/A'}</span>
                </TableCell>
                <TableCell>
                  <Badge variant={statusColors[employee.status] ?? 'secondary'} size="sm" dot>
                    {employee.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-secondary-500">
                  {employee.officeLocation || 'N/A'}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="outline" size="xs" asChild>
                      <Link href={`/dashboard/employees/${employee.id}`}>View</Link>
                    </Button>
                    {isAdminUser && (
                      <Button variant="outline" size="xs" asChild>
                        <Link href={`/dashboard/employees/${employee.id}/edit`}>Edit</Link>
                      </Button>
                    )}
                    {isAdminUser && (
                      <Button
                        variant="ghost"
                        size="xs"
                        disabled={
                          sendingCredentials === employee.id ||
                          (credentialCooldowns[employee.id] ?? 0) > 0
                        }
                        onClick={() =>
                          handleSendCredentials(
                            employee.id,
                            `${employee.firstName} ${employee.lastName}`,
                          )
                        }
                        title="Send welcome email"
                      >
                        {sendingCredentials === employee.id
                          ? 'Sending...'
                          : (credentialCooldowns[employee.id] ?? 0) > 0
                            ? `Resend in ${credentialCooldowns[employee.id]}s`
                            : 'Send Credentials'}
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t-2 border-secondary-100 px-6 py-4">
            <p className="text-sm text-secondary-500">
              Showing {(page - 1) * meta.limit + 1} to {Math.min(page * meta.limit, meta.total)} of{' '}
              {meta.total}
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
      </Card>
    </div>
  );
}
