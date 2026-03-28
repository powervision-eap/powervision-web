'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Input,
  Textarea,
} from '@/components/ui';
import {
  accountsService,
  Account,
  Contract,
  HeadcountHistory,
  employeesService,
  EmployeeCountsByStatus,
} from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useModulePermissions } from '@/hooks/usePermission';
import { headcountSchema, type HeadcountInput } from '@/lib/validators';

export default function AccountHeadcountPage() {
  const params = useParams();
  const accountId = params.id as string;
  const { addToast } = useToast();
  const { formRef: headcountFormRef, onValidationError: onHeadcountValidationError } =
    useFormValidation();
  const { canUpdate } = useModulePermissions('account_management');

  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [activeContract, setActiveContract] = useState<Contract | null>(null);
  const [headcountHistory, setHeadcountHistory] = useState<HeadcountHistory[]>([]);
  const [employeeCounts, setEmployeeCounts] = useState<EmployeeCountsByStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register: registerHeadcount,
    handleSubmit: handleSubmitHeadcountForm,
    reset: resetHeadcountForm,
    formState: { errors: headcountErrors },
  } = useForm<HeadcountInput>({
    resolver: zodResolver(headcountSchema),
    mode: 'onTouched',
  });

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [accountRes, contractsRes, countsRes] = await Promise.all([
          accountsService.getById(accountId),
          accountsService.getContracts(accountId),
          employeesService.getCountsByAccount(accountId),
        ]);
        if (cancelled) return;

        const acct = accountRes.data.data;
        const allContracts = contractsRes.data.data;
        const active = allContracts.find((c) => c.status === 'active') ?? null;

        setAccount(acct);
        setContracts(allContracts);
        setActiveContract(active);
        setEmployeeCounts(countsRes.data.data);

        // Always fetch account-level headcount history so entries from ALL
        // contracts are visible (e.g. initial-headcount records seeded by
        // contract creation). The stats at the top still reference the active
        // contract for contracted-headcount and utilization calculations.
        const headcountRes = await accountsService.getHeadcount(accountId);
        if (!cancelled) {
          setHeadcountHistory(headcountRes.data.data);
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
  }, [accountId]);

  /** Resolve a contractId to its contract number for display. */
  const getContractLabel = (contractId: string | null): string | null => {
    if (!contractId) return null;
    const c = contracts.find((ct) => ct.id === contractId);
    return c ? c.contractNumber : null;
  };

  const accountName = account?.name ?? 'Account';
  const currentHeadcount = headcountHistory.length > 0 ? headcountHistory[0] : null;
  const contractedHeadcount = activeContract?.contractedHeadcount ?? 0;
  const activeEmployees = employeeCounts?.active ?? 0;
  const separatedEmployees = employeeCounts?.separated ?? 0;
  const variance = activeEmployees - contractedHeadcount;
  const utilizationPct =
    contractedHeadcount > 0 ? Math.round((activeEmployees / contractedHeadcount) * 100) : 0;
  const utilizationBarWidth = Math.min(utilizationPct, 100);
  const utilizationColor =
    utilizationPct > 110
      ? 'bg-danger-500'
      : utilizationPct > 100
        ? 'bg-warning-500'
        : 'bg-success-500';
  const varianceColor =
    variance === 0 ? 'text-success-600' : variance < 0 ? 'text-danger-600' : 'text-warning-600';

  const onSubmitHeadcount = async (data: HeadcountInput) => {
    if (!activeContract) {
      addToast({
        type: 'error',
        title: 'No active contract',
        message: 'Please create and activate a contract before submitting headcount.',
      });
      return;
    }

    // Warn if headcount drops ≥ 20% from the previous value
    if (currentHeadcount && currentHeadcount.headcount > 0) {
      const percentDrop =
        ((currentHeadcount.headcount - data.headcount) / currentHeadcount.headcount) * 100;
      if (percentDrop >= 20) {
        const confirmed = confirm(
          `Headcount has decreased by ${Math.round(percentDrop)}% (from ${currentHeadcount.headcount} to ${data.headcount}). This may indicate separated employees. Continue?`,
        );
        if (!confirmed) return;
      }
    }

    setIsSubmitting(true);

    try {
      const result = await accountsService.submitHeadcount(accountId, activeContract.id, {
        headcount: data.headcount,
        separatedEmployees: data.separatedEmployees ?? 0,
        effectiveDate: data.effectiveDate,
        notes: data.notes || undefined,
      });
      setHeadcountHistory((prev) => [result.data.data, ...prev]);

      // Update local contract state with new headcount
      setActiveContract((prev) => (prev ? { ...prev, contractedHeadcount: data.headcount } : prev));

      setShowUpdateForm(false);
      resetHeadcountForm();
      addToast({
        type: 'success',
        title: 'Headcount submitted',
        message: 'Headcount has been updated successfully.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-secondary-100" />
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
        title="Headcount History"
        description={`Track employee headcount changes for ${accountName}`}
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: accountName, href: `/dashboard/accounts/${accountId}` },
          { label: 'Headcount' },
        ]}
        actions={
          canUpdate ? (
            <Button
              size="sm"
              onClick={() => setShowUpdateForm(!showUpdateForm)}
              disabled={!activeContract}
            >
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              Update Headcount
            </Button>
          ) : undefined
        }
      />

      {/* No Active Contract Warning */}
      {!activeContract && (
        <div className="rounded-2xl border-2 border-warning-200 bg-warning-50 p-4">
          <p className="text-warning-700">
            No active contract found. Headcount is tracked per contract.{' '}
            <a
              href={`/dashboard/accounts/${accountId}`}
              className="hover:text-warning-900 font-medium underline"
            >
              Create a contract first
            </a>
            .
          </p>
        </div>
      )}

      {/* Active Contract Info */}
      {activeContract && (
        <div className="rounded-2xl border-2 border-primary-100 bg-primary-50/50 p-4">
          <p className="text-sm text-secondary-600">
            Tracking headcount for contract{' '}
            <span className="font-semibold text-primary-700">{activeContract.contractNumber}</span>{' '}
            ({new Date(activeContract.startDate).toLocaleDateString()} —{' '}
            {new Date(activeContract.endDate).toLocaleDateString()})
          </p>
        </div>
      )}

      {/* Current Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Current Headcount</p>
          <p className="text-2xl font-bold text-secondary-900">
            {currentHeadcount?.headcount ?? 0}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Contracted</p>
          <p className="text-2xl font-bold text-secondary-900">{contractedHeadcount}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active Employees</p>
          <p className="text-2xl font-bold text-success-600">{activeEmployees}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Separated</p>
          <p className="text-2xl font-bold text-warning-600">{separatedEmployees}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Variance</p>
          <p className={`text-2xl font-bold ${varianceColor}`}>
            {variance > 0 ? '+' : ''}
            {variance}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Latest Update</p>
          <p className="text-2xl font-bold text-primary-600">
            {currentHeadcount
              ? new Date(currentHeadcount.effectiveDate).toLocaleDateString()
              : 'N/A'}
          </p>
        </Card>
      </div>

      {/* Utilization Bar */}
      {contractedHeadcount > 0 && (
        <Card padding="md">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-secondary-700">Headcount Utilization</p>
            <p className="text-sm font-semibold text-secondary-900">
              {activeEmployees} of {contractedHeadcount} contracted ({utilizationPct}%)
            </p>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-secondary-100">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${utilizationColor}`}
              style={{ width: `${utilizationBarWidth}%` }}
            />
          </div>
          {utilizationPct > 110 && (
            <p className="mt-1.5 text-xs font-medium text-danger-600">
              ⚠ Over contracted headcount by {variance}
            </p>
          )}
          {utilizationPct > 100 && utilizationPct <= 110 && (
            <p className="mt-1.5 text-xs font-medium text-warning-600">
              Active employees slightly above contracted headcount
            </p>
          )}
        </Card>
      )}

      {/* Monthly Submission Form */}
      {showUpdateForm && activeContract && (
        <Card>
          <CardHeader>
            <CardTitle>Submit Headcount Update</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              ref={headcountFormRef}
              noValidate
              onSubmit={handleSubmitHeadcountForm(onSubmitHeadcount, onHeadcountValidationError)}
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  label="Effective Date"
                  type="date"
                  required
                  error={headcountErrors.effectiveDate?.message}
                  {...registerHeadcount('effectiveDate')}
                />
                <Input
                  label="Headcount"
                  type="number"
                  min="0"
                  placeholder={String(currentHeadcount?.headcount ?? 0)}
                  required
                  error={headcountErrors.headcount?.message}
                  {...registerHeadcount('headcount')}
                />
                <Input
                  label="Separated Employees"
                  type="number"
                  min="0"
                  placeholder="0"
                  hint="Number of employees who separated since last submission"
                  error={headcountErrors.separatedEmployees?.message}
                  {...registerHeadcount('separatedEmployees')}
                />
              </div>
              <div className="mt-4">
                <Textarea
                  label="Notes (Optional)"
                  textareaSize="sm"
                  rows={2}
                  placeholder="Add any notes about this headcount update..."
                  {...registerHeadcount('notes')}
                />
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="outline" type="button" onClick={() => setShowUpdateForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting} loadingText="Submitting...">
                  Submit Update
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Headcount Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Headcount Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-48 items-center justify-center rounded-xl bg-secondary-50">
            <div className="text-center">
              <svg
                className="mx-auto mb-2 h-12 w-12 text-secondary-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              {/* TODO: PV-XXX — Recharts trend line */}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Update History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-secondary-100">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-secondary-500">
                  Effective Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-secondary-500">
                  Headcount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-secondary-500">
                  Separated
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-secondary-500">
                  Change
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-secondary-500">
                  Source
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {headcountHistory.length > 0 ? (
                headcountHistory.map((record, index) => {
                  const prevRecord = headcountHistory[index + 1];
                  const change = prevRecord ? record.headcount - prevRecord.headcount : 0;
                  return (
                    <tr
                      key={record.id}
                      className="transition-all duration-200 hover:bg-secondary-50/50"
                    >
                      <td className="px-6 py-4 font-medium text-secondary-900">
                        {new Date(record.effectiveDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-secondary-900">{record.headcount}</td>
                      <td className="px-6 py-4 text-secondary-900">
                        {record.separatedEmployees > 0 ? (
                          <span className="font-medium text-danger-600">
                            {record.separatedEmployees}
                          </span>
                        ) : (
                          <span className="text-secondary-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {index < headcountHistory.length - 1 ? (
                          <Badge
                            variant={change > 0 ? 'success' : change < 0 ? 'danger' : 'secondary'}
                          >
                            {change > 0 ? '+' : ''}
                            {change}
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Initial</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-secondary-500">
                        {record.source === 'contract_creation' ? (
                          <span>
                            Contract{' '}
                            {getContractLabel(record.contractId) ?? (
                              <span className="italic">unknown</span>
                            )}
                          </span>
                        ) : (
                          <span>
                            Manual
                            {record.contractId && getContractLabel(record.contractId)
                              ? ` · ${getContractLabel(record.contractId)}`
                              : ''}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-secondary-500">
                    No headcount history found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
