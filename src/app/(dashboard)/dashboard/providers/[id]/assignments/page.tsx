'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui';
import { providersService, accountsService } from '@/lib/services';
import type { ServiceAssignment, Provider } from '@/lib/services';
import type { Account } from '@/lib/services/accounts';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function ProviderAssignmentsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { addToast } = useToast();

  const [provider, setProvider] = useState<Provider | null>(null);
  const [assignments, setAssignments] = useState<ServiceAssignment[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Checkbox state: account IDs currently selected for quick-assign
  const [selectedAccountIds, setSelectedAccountIds] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchData = async (signal?: AbortSignal) => {
    try {
      setIsLoading(true);
      const [provRes, assignRes, accRes] = await Promise.all([
        providersService.getById(id, signal),
        providersService.getServiceAssignments(id, signal),
        accountsService.list({ limit: 100 }, signal),
      ]);
      setProvider(provRes.data.data);
      setAssignments(assignRes.data.data);
      setAccounts(accRes.data.data);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError' || (err as Error)?.name === 'CanceledError') return;
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void fetchData(controller.signal);
    return () => controller.abort();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Accounts already assigned
  const assignedAccountIds = useMemo(
    () => new Set(assignments.map((a) => a.accountId)),
    [assignments],
  );

  // Unassigned accounts available for quick-assign
  const unassignedAccounts = useMemo(
    () => accounts.filter((a) => !assignedAccountIds.has(a.id)),
    [accounts, assignedAccountIds],
  );

  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));

  const allSelected =
    unassignedAccounts.length > 0 && selectedAccountIds.size === unassignedAccounts.length;

  const toggleAccount = (accountId: string) => {
    setSelectedAccountIds((prev) => {
      const next = new Set(prev);
      if (next.has(accountId)) {
        next.delete(accountId);
      } else {
        next.add(accountId);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedAccountIds(new Set());
    } else {
      setSelectedAccountIds(new Set(unassignedAccounts.map((a) => a.id)));
    }
  };

  const handleQuickAssign = async () => {
    if (selectedAccountIds.size === 0) return;
    setIsSaving(true);
    const today = new Date().toISOString().split('T')[0];
    let successCount = 0;

    for (const accountId of selectedAccountIds) {
      try {
        await providersService.createServiceAssignment({
          providerId: id,
          accountId,
          serviceCodeId: null,
          isPrimary: false,
          startDate: today,
          endDate: null,
        });
        successCount++;
      } catch (err) {
        addToast({
          type: 'error',
          title: 'Failed',
          message: `Could not assign ${accountMap.get(accountId) ?? accountId}: ${getErrorMessage(err)}`,
        });
      }
    }

    if (successCount > 0) {
      addToast({
        type: 'success',
        title: `${successCount} account${successCount > 1 ? 's' : ''} assigned`,
        message: 'Service assignments created successfully.',
      });
    }

    setSelectedAccountIds(new Set());
    void fetchData();
    setIsSaving(false);
  };

  const handleDelete = async (assignId: string) => {
    setDeletingId(assignId);
    try {
      await providersService.deleteServiceAssignment(assignId);
      setAssignments((prev) => prev.filter((a) => a.id !== assignId));
      addToast({ type: 'success', title: 'Removed', message: 'Service assignment removed.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error}</p>
        <Button variant="outline" onClick={() => void fetchData()}>
          Try Again
        </Button>
      </div>
    );
  }

  const providerName = provider ? `${provider.firstName} ${provider.lastName}` : 'Counselor';

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Service Assignments"
        description={`Account assignments for ${providerName}`}
        breadcrumbs={[
          { label: 'Counselors', href: '/dashboard/providers' },
          { label: providerName, href: `/dashboard/providers/${id}` },
          { label: 'Assignments' },
        ]}
      />

      {/* Quick-Assign Checkbox List */}
      {unassignedAccounts.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Assign Accounts</CardTitle>
                <p className="mt-1 text-sm text-secondary-500">
                  Select accounts to assign to this provider. Start date defaults to today.
                </p>
              </div>
              {selectedAccountIds.size > 0 && (
                <Button onClick={handleQuickAssign} isLoading={isSaving} loadingText="Assigning...">
                  Assign {selectedAccountIds.size} Account
                  {selectedAccountIds.size > 1 ? 's' : ''}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {/* Select All */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-secondary-100 px-4 py-3 transition-colors hover:bg-primary-50">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  className="h-4 w-4 accent-primary-600"
                />
                <span className="text-sm font-semibold text-ranger">
                  Select All ({unassignedAccounts.length})
                </span>
              </label>

              {/* Account checkboxes */}
              {unassignedAccounts.map((account) => (
                <label
                  key={account.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3 transition-colors ${
                    selectedAccountIds.has(account.id)
                      ? 'border-primary-300 bg-primary-50'
                      : 'border-transparent hover:bg-secondary-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedAccountIds.has(account.id)}
                    onChange={() => toggleAccount(account.id)}
                    className="h-4 w-4 accent-primary-600"
                  />
                  <span className="text-sm text-ranger">{account.name}</span>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Current Assignments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Current Assignments ({assignments.length})</CardTitle>
        </CardHeader>
        {assignments.length === 0 ? (
          <CardContent>
            <p className="text-sm text-secondary-400">
              {unassignedAccounts.length > 0
                ? 'No assignments yet — select accounts above to get started.'
                : 'No service assignments yet.'}
            </p>
          </CardContent>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Primary</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">
                    {accountMap.get(a.accountId) ?? a.accountId.slice(0, 8) + '…'}
                  </TableCell>
                  <TableCell>{new Date(a.startDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    {a.endDate ? new Date(a.endDate).toLocaleDateString() : '—'}
                  </TableCell>
                  <TableCell>
                    {a.isPrimary && (
                      <Badge variant="success" size="sm">
                        Primary
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={a.isActive ? 'success' : 'secondary'} size="sm">
                      {a.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="xs"
                      disabled={deletingId === a.id}
                      onClick={() => handleDelete(a.id)}
                    >
                      {deletingId === a.id ? 'Removing...' : 'Remove'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* All accounts assigned — success state */}
      {unassignedAccounts.length === 0 && assignments.length > 0 && (
        <div className="rounded-2xl border-2 border-primary-200 bg-primary-50 p-4 text-center">
          <p className="text-sm font-medium text-primary-700">
            ✅ This provider is assigned to all available accounts.
          </p>
        </div>
      )}

      <div className="flex justify-start">
        <Button variant="outline" asChild>
          <Link href={`/dashboard/providers/${id}`}>Back to Profile</Link>
        </Button>
      </div>
    </div>
  );
}
