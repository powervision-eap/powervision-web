'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores';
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
  Switch,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';
import { accountsService, Account } from '@/lib/services';
import { getErrorMessage, PaginatedResponse } from '@/lib/api';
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
  active: 'success',
  pending: 'warning',
  expiring: 'danger',
  inactive: 'secondary',
};

export default function AccountsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { addToast } = useToast();
  // TC-7.2: Gate action buttons by granular module permissions
  const { canCreate } = useModulePermissions('account_management');

  // Account-scoped users (POC/employee) → redirect to their account.
  // Block ALL rendering and data fetching until redirect completes.
  const isAccountScoped = !!user?.accountId;
  useEffect(() => {
    if (isAccountScoped) {
      router.replace(`/dashboard/accounts/${user.accountId}`);
    }
  }, [isAccountScoped, router, user]);

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginatedResponse<Account>['meta'] | null>(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [showSubAccounts, setShowSubAccounts] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(id);
  }, [search]);

  useEffect(() => {
    // Don't fetch accounts if user is scoped — redirect is in progress
    if (isAccountScoped) return;
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await accountsService.list({
          page,
          limit: 10,
          search: debouncedSearch || undefined,
          topLevelOnly: !showSubAccounts,
        });
        if (!cancelled) {
          setAccounts(response.data.data);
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
  }, [page, debouncedSearch, showSubAccounts, isAccountScoped]);

  const handleExport = () => {
    addToast({
      type: 'info',
      title: 'Coming soon',
      message: 'Accounts export is not yet available. This feature is planned for a future sprint.',
    });
  };

  const totalAccounts = meta?.total ?? 0;
  // NOTE: activeAccounts and totalEmployees intentionally omitted — the accounts[]
  // array is a single page slice (≤ limit records), so aggregating it here would
  // produce misleading per-page counts. These stats will be restored once the
  // backend exposes a GET /accounts/summary endpoint with SQL-level aggregation.

  const stats = [
    {
      label: 'Total Accounts',
      value: totalAccounts,
      change: '',
      changeType: 'positive' as const,
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      ),
      color: 'primary',
    },
    {
      label: 'Current Page',
      value: `${meta?.totalPages ? page : 1} / ${meta?.totalPages || 1}`,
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
      color: 'info',
    },
    {
      label: 'Showing',
      value:
        totalAccounts === 0
          ? '0'
          : `${(page - 1) * (meta?.limit ?? 10) + 1}–${Math.min(page * (meta?.limit ?? 10), totalAccounts)}`,
      change: '',
      changeType: 'positive' as const,
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M4 6h16M4 10h16M4 14h10M4 18h6"
          />
        </svg>
      ),
      color: 'success',
    },
    {
      label: 'Results Per Page',
      value: meta?.limit ?? 10,
      change: '',
      changeType: 'positive' as const,
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
      ),
      color: 'warning',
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
          <h1 className="text-2xl font-bold sm:text-3xl">Accounts</h1>
          <p className="mt-1 text-secondary-500">Manage company accounts and contracts</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="md" onClick={handleExport}>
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
          {canCreate && (
            <Button size="md" asChild>
              <Link href="/dashboard/accounts/new">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Add Account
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
            <CardLink key={stat.label} href="/dashboard/accounts" padding="md">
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

      {/* Search + Filter */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <Input
                placeholder="Search accounts..."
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
            <div className="flex shrink-0 items-center gap-2">
              <Switch
                checked={showSubAccounts}
                onCheckedChange={(checked) => {
                  setShowSubAccounts(checked);
                  setPage(1);
                }}
                id="show-sub-accounts"
              />
              <label
                htmlFor="show-sub-accounts"
                className="cursor-pointer select-none text-sm font-medium text-secondary-700"
              >
                Show Sub-Accounts
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Accounts Table */}
      <Card>
        <CardHeader>
          <CardTitle>{showSubAccounts ? 'All Accounts' : 'Parent Accounts'}</CardTitle>
          <span className="text-sm text-secondary-500">{meta?.total ?? 0} accounts</span>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Industry</TableHead>
              <TableHead>Headcount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Company Code</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {accounts.map((account) => (
              <TableRow key={account.id} isClickable>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar name={account.name} size="sm" />
                    <div className="flex items-center gap-1.5">
                      <TextLink href={`/dashboard/accounts/${account.id}`} className="font-medium">
                        {account.name}
                      </TextLink>
                      {account.parentAccountId && (
                        <span className="rounded-xl bg-secondary-100 px-1.5 py-0.5 text-[10px] font-semibold text-secondary-500">
                          SUB
                        </span>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="info" size="sm">
                    {account.industry || 'N/A'}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-secondary-400">see contract</TableCell>
                <TableCell>
                  <Badge
                    variant={account.isActive ? statusColors.active : statusColors.inactive}
                    size="sm"
                    dot
                  >
                    {account.isActive ? 'active' : 'inactive'}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-sm text-secondary-500">
                  {account.companyCode ?? '—'}
                </TableCell>
                <TableCell className="text-sm text-secondary-500">
                  {new Date(account.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="outline" size="xs" asChild>
                      <Link href={`/dashboard/accounts/${account.id}/contracts`}>
                        View Contract
                      </Link>
                    </Button>
                    <Button variant="ghost" size="icon-sm" asChild>
                      <Link href={`/dashboard/accounts/${account.id}`}>
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                          />
                        </svg>
                      </Link>
                    </Button>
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
