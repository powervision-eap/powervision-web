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

const statusConfig: Record<
  string,
  { label: string; variant: 'success' | 'warning' | 'secondary' }
> = {
  active: { label: 'Active', variant: 'success' },
  pending: { label: 'Pending', variant: 'warning' },
  expired: { label: 'Expired', variant: 'secondary' },
};

export default function AccountContractsPage() {
  const params = useParams();
  const accountId = params.id as string;

  const [showNewContract, setShowNewContract] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [accountRes, contractsRes] = await Promise.all([
          accountsService.getById(accountId),
          accountsService.getContracts(accountId),
        ]);
        setAccount(accountRes.data.data);
        setContracts(contractsRes.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [accountId]);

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
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Contract Type
                </label>
                <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="">Select type</option>
                  <option value="pepm">Per Employee Per Month (PEPM)</option>
                  <option value="flat">Flat Rate Annual</option>
                  <option value="payperuse">Pay Per Use</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  EAP Plan
                </label>
                <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="">Select plan</option>
                  <option value="standard">Standard - 6 Sessions</option>
                  <option value="enhanced">Enhanced - 12 Sessions</option>
                  <option value="premium">Premium - Unlimited</option>
                </select>
              </div>
              <Input label="Start Date" type="date" />
              <Input label="End Date" type="date" />
              <Input label="Eligible Employees" type="number" placeholder="500" />
              <Input label="Monthly Rate ($)" type="number" placeholder="5000" />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowNewContract(false)}>
                Cancel
              </Button>
              <Button>Create Contract</Button>
            </div>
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
                const isExpired = new Date(contract.endDate) < new Date();
                const statusKey = isExpired ? 'expired' : 'active';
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
                        <h3 className="font-medium text-secondary-900">{contract.programType}</h3>
                        <p className="mt-1 text-sm text-secondary-500">
                          Session Limit: {contract.sessionLimit}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-secondary-900">
                          {contract.sessionsUsed} / {contract.sessionLimit}
                        </p>
                        <p className="text-sm text-secondary-500">sessions used</p>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-4 border-t border-secondary-100 pt-4">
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
                      <div className="text-right">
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
