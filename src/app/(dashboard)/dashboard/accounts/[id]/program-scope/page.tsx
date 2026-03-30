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
} from '@/components/ui';
import {
  accountsService,
  Account,
  Contract,
  ProgramScope,
  serviceCodesService,
  ServiceCode,
} from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useModulePermissions } from '@/hooks/usePermission';
import {
  scopeEditSchema,
  type ScopeEditInput,
  scopeCreateSchema,
  type ScopeCreateInput,
} from '@/lib/validators';

export default function ProgramScopePage() {
  const params = useParams();
  const accountId = params.id as string;
  const { addToast } = useToast();
  const { formRef: editFormRef, onValidationError: onEditValidationError } = useFormValidation();
  const { formRef: createFormRef, onValidationError: onCreateValidationError } =
    useFormValidation();
  const { canCreate, canUpdate, canDelete } = useModulePermissions('account_management');

  const [editingScope, setEditingScope] = useState<ProgramScope | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [scopes, setScopes] = useState<ProgramScope[]>([]);
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Edit scope form ──
  const {
    register: registerScope,
    handleSubmit: handleSubmitScope,
    reset: resetScopeForm,
    formState: { errors: scopeErrors },
  } = useForm<ScopeEditInput>({
    resolver: zodResolver(scopeEditSchema),
    mode: 'onTouched',
    defaultValues: { mode: '', sessionsIncluded: 0, ppuRate: null },
  });

  // ── Create scope form (separate schema — includes serviceCodeId) ──
  const [creatingScope, setCreatingScope] = useState(false);
  const {
    register: registerNewScope,
    handleSubmit: handleSubmitNewScope,
    reset: resetNewScopeForm,
    formState: { errors: newScopeErrors },
  } = useForm<ScopeCreateInput>({
    resolver: zodResolver(scopeCreateSchema),
    mode: 'onTouched',
    defaultValues: { serviceCodeId: '', mode: '', sessionsIncluded: 0, ppuRate: null },
  });

  // Reset edit form whenever a scope entry is opened for editing
  useEffect(() => {
    if (editingScope) {
      resetScopeForm({
        mode: editingScope.mode,
        sessionsIncluded: editingScope.sessionsIncluded,
        ppuRate: editingScope.ppuRate ?? null,
      });
    }
  }, [editingScope, resetScopeForm]);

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

        // Use the active contract for scope fetching; fall back to the first contract.
        const firstContract =
          contractsRes.data.data.find((c) => c.status === 'active') ?? contractsRes.data.data[0];
        if (firstContract) {
          const scopesRes = await accountsService.getScopes(accountId, firstContract.id);
          if (!cancelled) {
            setScopes(scopesRes.data.data);
          }
        }

        // Service codes are required by the create-scope form — fetch non-fatally.
        try {
          const page1 = await serviceCodesService.list({ page: 1, limit: 100 });
          const all = [...page1.data.data];
          if (page1.data.meta.total > 100) {
            const page2 = await serviceCodesService.list({ page: 2, limit: 100 });
            all.push(...page2.data.data);
          }
          if (!cancelled) {
            setServiceCodes(all.filter((sc) => sc.isActive));
          }
        } catch {
          // Service codes unavailable — create form will show an empty dropdown.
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

  const onEditScope = async (data: ScopeEditInput) => {
    if (!editingScope || !activeContract) return;
    setIsSubmittingEdit(true);

    try {
      const res = await accountsService.updateScope(accountId, activeContract.id, editingScope.id, {
        mode: data.mode,
        sessionsIncluded: data.sessionsIncluded,
        ppuRate: data.ppuRate ?? null,
      });
      setScopes((prev) => prev.map((s) => (s.id === editingScope.id ? res.data.data : s)));
      setEditingScope(null);
      addToast({ type: 'success', title: 'Updated', message: 'Scope entry updated.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  const onCreateScope = async (data: ScopeCreateInput) => {
    if (!activeContract) return;
    setIsSubmittingCreate(true);
    try {
      const res = await accountsService.createScope(accountId, activeContract.id, {
        serviceCodeId: data.serviceCodeId,
        mode: data.mode,
        sessionsIncluded: data.sessionsIncluded,
        ppuRate: data.ppuRate ?? null,
      });
      setScopes((prev) => [...prev, res.data.data]);
      setCreatingScope(false);
      resetNewScopeForm();
      addToast({ type: 'success', title: 'Created', message: 'Scope entry added.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmittingCreate(false);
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
  // Prefer the contract with status === 'active'; fall back to the first in the list.
  const activeContract = contracts.find((c) => c.status === 'active') ?? contracts[0] ?? null;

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

      {/* Edit Scope Entry Card — only rendered when a scope row is being edited */}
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
            <form
              ref={editFormRef}
              noValidate
              onSubmit={handleSubmitScope(onEditScope, onEditValidationError)}
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Input
                  label="Mode"
                  placeholder="e.g. face-to-face"
                  required
                  error={scopeErrors.mode?.message}
                  {...registerScope('mode')}
                />
                <Input
                  label="Sessions Included"
                  type="number"
                  min="0"
                  required
                  error={scopeErrors.sessionsIncluded?.message}
                  {...registerScope('sessionsIncluded')}
                />
                <Input
                  label="PPU Rate (optional)"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  error={scopeErrors.ppuRate?.message}
                  {...registerScope('ppuRate')}
                />
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="outline" type="button" onClick={() => setEditingScope(null)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmittingEdit} loadingText="Saving...">
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Program Scopes from API */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Program Scopes</CardTitle>
            {activeContract && !creatingScope && canCreate && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditingScope(null);
                  setCreatingScope(true);
                }}
              >
                <svg
                  className="mr-1.5 h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Add Scope Entry
              </Button>
            )}
          </CardHeader>

          {/* Inline create form — only one UI state is open at a time */}
          {creatingScope && (
            <CardContent className="border-b-2 border-secondary-100">
              <form
                ref={createFormRef}
                noValidate
                onSubmit={handleSubmitNewScope(onCreateScope, onCreateValidationError)}
              >
                <p className="mb-3 text-sm font-medium text-secondary-700">New Scope Entry</p>

                {/* Service Code — required for new records; immutable on edit */}
                <div className="mb-4">
                  <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                    Service Code <span className="text-danger-500">*</span>
                  </label>
                  <select
                    {...registerNewScope('serviceCodeId')}
                    className="h-10 w-full rounded-xl border-2 border-secondary-200 bg-white px-3 text-sm text-secondary-900 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/10"
                    aria-label="Service code"
                  >
                    <option value="">Select service code…</option>
                    {serviceCodes.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        {sc.name}
                        {sc.category ? ` — ${sc.category}` : ''}
                      </option>
                    ))}
                  </select>
                  {newScopeErrors.serviceCodeId && (
                    <p className="mt-1 text-xs text-danger-600">
                      {newScopeErrors.serviceCodeId.message}
                    </p>
                  )}
                  {serviceCodes.length === 0 && (
                    <p className="mt-1 text-xs text-secondary-400">
                      No service codes available — check permissions or reload the page.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <Input
                    label="Mode"
                    placeholder="e.g. face-to-face"
                    required
                    error={newScopeErrors.mode?.message}
                    {...registerNewScope('mode')}
                  />
                  <Input
                    label="Sessions Included"
                    type="number"
                    min="0"
                    required
                    error={newScopeErrors.sessionsIncluded?.message}
                    {...registerNewScope('sessionsIncluded')}
                  />
                  <Input
                    label="PPU Rate (optional)"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    error={newScopeErrors.ppuRate?.message}
                    {...registerNewScope('ppuRate')}
                  />
                </div>
                <div className="mt-4 flex justify-end gap-3">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => {
                      setCreatingScope(false);
                      resetNewScopeForm();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" isLoading={isSubmittingCreate} loadingText="Adding...">
                    Add Scope Entry
                  </Button>
                </div>
              </form>
            </CardContent>
          )}

          <CardContent>
            <div className="space-y-3">
              {scopes.length > 0 ? (
                scopes.map((scope) => {
                  const scName = serviceCodes.find((sc) => sc.id === scope.serviceCodeId)?.name;
                  const currencySymbol = activeContract?.currency ?? '₱';
                  return (
                    <div
                      key={scope.id}
                      className="flex items-center justify-between rounded-xl border-2 border-secondary-100 bg-ivory p-3 transition-all duration-200"
                    >
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-2 rounded-full bg-success-500" />
                          <span className="font-medium text-secondary-900">{scope.mode}</span>
                        </div>
                        {scName && (
                          <span className="ml-5 text-xs text-secondary-500">{scName}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{scope.sessionsIncluded} sessions</Badge>
                        {scope.ppuRate && (
                          <Badge variant="info">
                            {currencySymbol}
                            {scope.ppuRate}/session
                          </Badge>
                        )}
                        {/* Clicking Edit closes the create form to avoid dual-form + shared isSubmitting */}
                        {canUpdate && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => {
                              setCreatingScope(false);
                              resetNewScopeForm();
                              setEditingScope(scope);
                            }}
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
                        )}
                        {canDelete && (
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
                        )}
                      </div>
                    </div>
                  );
                })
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
