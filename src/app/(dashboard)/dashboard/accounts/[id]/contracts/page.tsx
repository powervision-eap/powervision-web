'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Input,
} from '@/components/ui';
import { accountsService, Account, Contract } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

const statusConfig: Record<
  string,
  { label: string; variant: 'success' | 'warning' | 'secondary' | 'danger' }
> = {
  active: { label: 'Active', variant: 'success' },
  pending: { label: 'Pending', variant: 'warning' },
  expired: { label: 'Expired', variant: 'secondary' },
  draft: { label: 'Draft', variant: 'warning' },
  terminated: { label: 'Terminated', variant: 'danger' },
};

export default function AccountContractsPage() {
  const params = useParams();
  const accountId = params.id as string;
  const { addToast } = useToast();

  const [showNewContract, setShowNewContract] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [accountRes, contractsRes] = await Promise.all([
          accountsService.getById(accountId),
          accountsService.getContracts(accountId),
        ]);
        if (!cancelled) {
          setAccount(accountRes.data.data);
          setContracts(contractsRes.data.data);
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

  const handleCreateContract = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    try {
      const response = await accountsService.createContract(accountId, {
        contractNumber: formData.get('contractNumber') as string,
        contractType: formData.get('contractType') as string,
        programType: formData.get('programType') as string,
        startDate: formData.get('startDate') as string,
        endDate: formData.get('endDate') as string,
        sessionLimit: Number(formData.get('sessionLimit')) || 0,
        description: (formData.get('description') as string) || null,
        clientType: (formData.get('clientType') as string) || null,
        currency: (formData.get('currency') as string) || 'PHP',
        rate: formData.get('rate') ? Number(formData.get('rate')) : null,
        rateType: (formData.get('rateType') as string) || null,
        dataDestructionRequired: formData.get('dataDestructionRequired') === 'on',
      });
      setContracts((prev) => [...prev, response.data.data]);
      setShowNewContract(false);
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusUpdate = async (contractId: string, newStatus: string) => {
    if (!confirm(`Change contract status to ${newStatus}?`)) return;
    setUpdatingStatus(contractId);
    try {
      const res = await accountsService.updateContractStatus(accountId, contractId, newStatus);
      setContracts((prev) => prev.map((c) => (c.id === contractId ? res.data.data : c)));
      addToast({
        type: 'success',
        title: 'Updated',
        message: `Contract status changed to ${newStatus}.`,
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setUpdatingStatus(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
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

  const accountName = account?.name ?? 'Account';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contracts"
        description={`Manage contracts for ${accountName}`}
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: accountName, href: `/dashboard/accounts/${accountId}` },
          { label: 'Contracts' },
        ]}
        actions={
          <Button size="sm" onClick={() => setShowNewContract(!showNewContract)}>
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            New Contract
          </Button>
        }
      />

      {showNewContract && (
        <Card>
          <CardHeader>
            <CardTitle>New Contract</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateContract}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  label="Contract Number"
                  name="contractNumber"
                  placeholder="CNT-2026-001"
                  required
                />
                <div>
                  <label className="mb-2 block text-sm font-medium text-secondary-700">
                    Contract Type
                  </label>
                  <select
                    name="contractType"
                    required
                    className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  >
                    <option value="">Select type</option>
                    <option value="pepm">Per Employee Per Month (PEPM)</option>
                    <option value="flat">Flat Rate Annual</option>
                    <option value="payperuse">Pay Per Use</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-secondary-700">
                    Program Type
                  </label>
                  <select
                    name="programType"
                    required
                    className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  >
                    <option value="">Select plan</option>
                    <option value="standard">Standard - 6 Sessions</option>
                    <option value="enhanced">Enhanced - 12 Sessions</option>
                    <option value="premium">Premium - Unlimited</option>
                  </select>
                </div>
                <Input label="Client Type" name="clientType" placeholder="Corporate" />
                <Input label="Start Date" name="startDate" type="date" required />
                <Input label="End Date" name="endDate" type="date" required />
                <Input
                  label="Session Limit"
                  name="sessionLimit"
                  type="number"
                  placeholder="500"
                  required
                />
                <Input label="Currency" name="currency" placeholder="PHP" defaultValue="PHP" />
                <Input label="Rate" name="rate" type="number" step="0.01" placeholder="5000.00" />
                <div>
                  <label className="mb-2 block text-sm font-medium text-secondary-700">
                    Rate Type
                  </label>
                  <select
                    name="rateType"
                    className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  >
                    <option value="">Select rate type</option>
                    <option value="pepm">PEPM</option>
                    <option value="monthly_fee">Monthly Fee</option>
                    <option value="tiered">Tiered</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-secondary-700">
                    Description
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    placeholder="Contract description..."
                    className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="dataDestructionRequired"
                    id="dataDestructionRequired"
                    className="h-4 w-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                  />
                  <label htmlFor="dataDestructionRequired" className="text-sm text-secondary-700">
                    Data Destruction Required
                  </label>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="outline" type="button" onClick={() => setShowNewContract(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Contract'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Contract History ({contracts.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {contracts.length > 0 ? (
              contracts.map((contract) => {
                const statusKey =
                  contract.status ||
                  (new Date(contract.endDate) < new Date() ? 'expired' : 'active');
                const status = statusConfig[statusKey] ?? {
                  label: statusKey,
                  variant: 'secondary' as const,
                };
                return (
                  <div
                    key={contract.id}
                    className="p-6 transition-all duration-200 hover:bg-secondary-50/50"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="mb-2 flex items-center gap-3">
                          <span className="font-mono text-sm text-secondary-500">
                            {contract.contractNumber}
                          </span>
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </div>
                        <h3 className="font-medium text-secondary-900">
                          {contract.programType || 'N/A'}
                        </h3>
                        {contract.description && (
                          <p className="mt-1 text-sm text-secondary-600">{contract.description}</p>
                        )}
                        <div className="mt-2 flex flex-wrap gap-3 text-xs text-secondary-500">
                          {contract.contractType && (
                            <span className="rounded-lg bg-secondary-100 px-2 py-1">
                              {contract.contractType}
                            </span>
                          )}
                          {contract.rate && (
                            <span className="rounded-lg bg-secondary-100 px-2 py-1">
                              {contract.currency} {contract.rate.toLocaleString()}{' '}
                              {contract.rateType && `(${contract.rateType})`}
                            </span>
                          )}
                          {contract.dataDestructionRequired && (
                            <span className="rounded-lg bg-warning-100 px-2 py-1 text-warning-700">
                              Data Destruction Required
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-secondary-900">
                          {contract.sessionsUsed} / {contract.sessionLimit}
                        </p>
                        <p className="text-sm text-secondary-500">sessions used</p>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-4 border-t-2 border-secondary-100 pt-4">
                      <div>
                        <p className="text-xs text-secondary-500">Period</p>
                        <p className="text-sm font-medium text-secondary-900">
                          {new Date(contract.startDate).toLocaleDateString()} -{' '}
                          {new Date(contract.endDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-secondary-500">Sessions Used</p>
                        <p className="text-sm font-medium text-secondary-900">
                          {contract.sessionsUsed}
                        </p>
                      </div>
                      <div className="flex justify-end gap-2">
                        {contract.status === 'draft' && (
                          <Button
                            variant="success"
                            size="sm"
                            onClick={() => void handleStatusUpdate(contract.id, 'active')}
                            disabled={updatingStatus === contract.id}
                          >
                            {updatingStatus === contract.id ? 'Activating...' : 'Activate'}
                          </Button>
                        )}
                        {contract.status === 'active' && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => void handleStatusUpdate(contract.id, 'terminated')}
                            disabled={updatingStatus === contract.id}
                          >
                            {updatingStatus === contract.id ? 'Terminating...' : 'Terminate'}
                          </Button>
                        )}
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="p-6 text-center text-secondary-500">No contracts found.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
