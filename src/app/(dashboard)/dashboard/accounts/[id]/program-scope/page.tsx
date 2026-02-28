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
import { accountsService, Account, Contract, ProgramScope } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

export default function ProgramScopePage() {
  const params = useParams();
  const accountId = params.id as string;

  const [isEditing, setIsEditing] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [scopes, setScopes] = useState<ProgramScope[]>([]);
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

        // If there's an active contract, fetch its scopes
        const firstContract = contractsRes.data.data[0];
        if (firstContract) {
          const scopesRes = await accountsService.getScopes(accountId, firstContract.id);
          setScopes(scopesRes.data.data);
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    void fetchData();
  }, [accountId]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-secondary-100" />
          ))}
        </div>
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
  const activeContract = contracts.length > 0 ? contracts[0] : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Program Scope"
        description={`Configure EAP program scope for ${accountName}`}
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: accountName, href: `/dashboard/accounts/${accountId}` },
          { label: 'Program Scope' },
        ]}
        actions={
          <Button
            size="sm"
            variant={isEditing ? 'primary' : 'outline'}
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? 'Save Changes' : 'Edit Scope'}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Program Scopes from API */}
        <Card>
          <CardHeader>
            <CardTitle>Program Scopes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {scopes.length > 0 ? (
                scopes.map((scope) => (
                  <div
                    key={scope.id}
                    className="flex items-center justify-between rounded-xl border-2 border-secondary-100 bg-ivory p-3 transition-all duration-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full bg-success-500" />
                      <span className="font-medium text-secondary-900">{scope.mode}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{scope.sessionsIncluded} sessions</Badge>
                      {scope.ppuRate && <Badge variant="info">${scope.ppuRate}/session</Badge>}
                    </div>
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-secondary-500">
                  No scopes configured for this contract.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Contract Info */}
        <Card>
          <CardHeader>
            <CardTitle>Active Contract</CardTitle>
          </CardHeader>
          <CardContent>
            {activeContract ? (
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Contract Number</p>
                  <p className="font-mono font-medium text-secondary-900">
                    {activeContract.contractNumber}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Program Type</p>
                  <p className="font-medium text-secondary-900">{activeContract.programType}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Session Limit</p>
                  <p className="font-medium text-secondary-900">{activeContract.sessionLimit}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Sessions Used</p>
                  <p className="font-medium text-secondary-900">
                    {activeContract.sessionsUsed} / {activeContract.sessionLimit}
                  </p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary-100">
                    <div
                      className="h-full rounded-full bg-primary-500"
                      style={{
                        width: `${activeContract.sessionLimit > 0 ? (activeContract.sessionsUsed / activeContract.sessionLimit) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="py-4 text-center text-secondary-500">No active contract found.</p>
            )}
          </CardContent>
        </Card>

        {/* Session Limits */}
        <Card>
          <CardHeader>
            <CardTitle>Session Limits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Sessions per Issue
                </label>
                {isEditing ? (
                  <Input type="number" defaultValue={String(activeContract?.sessionLimit ?? 12)} />
                ) : (
                  <p className="text-lg font-bold text-secondary-900">
                    {activeContract?.sessionLimit ?? 12} sessions
                  </p>
                )}
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Annual Maximum per Person
                </label>
                {isEditing ? (
                  <Input type="number" defaultValue="24" />
                ) : (
                  <p className="text-lg font-bold text-secondary-900">24 sessions</p>
                )}
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Rollover Policy
                </label>
                {isEditing ? (
                  <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                    <option value="none">No Rollover</option>
                    <option value="partial">Partial Rollover (50%)</option>
                    <option value="full">Full Rollover</option>
                  </select>
                ) : (
                  <p className="text-lg font-bold text-secondary-900">No Rollover</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Access Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Access Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border-2 border-secondary-100 p-3">
                <div>
                  <p className="font-medium text-secondary-900">Self-Referral</p>
                  <p className="text-sm text-secondary-500">Allow employees to self-refer</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  disabled={!isEditing}
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl border-2 border-secondary-100 p-3">
                <div>
                  <p className="font-medium text-secondary-900">Manager Referral</p>
                  <p className="text-sm text-secondary-500">Allow manager referrals</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  disabled={!isEditing}
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl border-2 border-secondary-100 p-3">
                <div>
                  <p className="font-medium text-secondary-900">Anonymous Access</p>
                  <p className="text-sm text-secondary-500">Allow anonymous hotline calls</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  disabled={!isEditing}
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
