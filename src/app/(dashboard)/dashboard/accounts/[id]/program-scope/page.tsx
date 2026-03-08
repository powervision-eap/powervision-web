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
import { useToast } from '@/stores/ui-store';

export default function ProgramScopePage() {
  const params = useParams();
  const accountId = params.id as string;
  const { addToast } = useToast();

  const [editingScope, setEditingScope] = useState<ProgramScope | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [scopes, setScopes] = useState<ProgramScope[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmittingScope, setIsSubmittingScope] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

        const firstContract = contractsRes.data.data[0];
        if (firstContract) {
          const scopesRes = await accountsService.getScopes(accountId, firstContract.id);
          if (!cancelled) {
            setScopes(scopesRes.data.data);
          }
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

  const handleDeleteScope = async (scopeId: string) => {
    if (!activeContract) return;
    if (!confirm('Delete this scope entry?')) return;
    try {
      await accountsService.deleteScope(accountId, activeContract.id, scopeId);
      setScopes((prev) => prev.filter((s) => s.id !== scopeId));
      addToast({ type: 'success', title: 'Deleted', message: 'Scope entry removed.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    }
  };

  const handleEditScope = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingScope || !activeContract) return;
    setIsSubmittingScope(true);
    const formData = new FormData(e.currentTarget);

    try {
      const res = await accountsService.updateScope(accountId, activeContract.id, editingScope.id, {
        mode: formData.get('mode') as string,
        sessionsIncluded: Number(formData.get('sessionsIncluded')),
        ppuRate: formData.get('ppuRate') ? Number(formData.get('ppuRate')) : null,
      });
      setScopes((prev) => prev.map((s) => (s.id === editingScope.id ? res.data.data : s)));
      setEditingScope(null);
      addToast({ type: 'success', title: 'Updated', message: 'Scope entry updated.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmittingScope(false);
    }
  };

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
            variant="outline"
            disabled
            title="Session Limits and Access Settings editing coming in a future sprint"
          >
            Edit Session Limits &amp; Access
          </Button>
        }
      />

      {/* Edit Scope Entry Dialog */}
      {editingScope && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Edit Scope — {editingScope.mode}</CardTitle>
              <Button
                variant="ghost"
                size="icon-sm"
                type="button"
                onClick={() => setEditingScope(null)}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleEditScope}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Input
                  label="Mode"
                  name="mode"
                  placeholder="e.g. face-to-face"
                  defaultValue={editingScope.mode}
                  required
                />
                <Input
                  label="Sessions Included"
                  name="sessionsIncluded"
                  type="number"
                  min="0"
                  defaultValue={String(editingScope.sessionsIncluded)}
                  required
                />
                <Input
                  label="PPU Rate (optional)"
                  name="ppuRate"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={editingScope.ppuRate !== null ? String(editingScope.ppuRate) : ''}
                  placeholder="0.00"
                />
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="outline" type="button" onClick={() => setEditingScope(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmittingScope}>
                  {isSubmittingScope ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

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
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setEditingScope(scope)}
                        title="Edit scope"
                      >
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
                            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                          />
                        </svg>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => void handleDeleteScope(scope.id)}
                        title="Delete scope"
                      >
                        <svg
                          className="h-4 w-4 text-danger-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </Button>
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

        {/* Session Limits — editing coming in a future sprint */}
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
                <p className="text-lg font-bold text-secondary-900">
                  {activeContract?.sessionLimit ?? 12} sessions
                </p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Annual Maximum per Person
                </label>
                <p className="text-lg font-bold text-secondary-900">24 sessions</p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Rollover Policy
                </label>
                <p className="text-lg font-bold text-secondary-900">No Rollover</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Access Settings — editing coming in a future sprint */}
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
                  disabled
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
                  disabled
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
                  disabled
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
