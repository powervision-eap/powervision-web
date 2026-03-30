'use client';

import { useState, useEffect, useRef } from 'react';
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
  TextLink,
  SubAccountSelector,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, NativeSelectField, Checkbox } from '@/components/ui';
import { billingEditSchema, type BillingEditInput } from '@/lib/validators';
import { useFormValidation } from '@/hooks/use-form-validation';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';
import {
  accountsService,
  Account,
  Contract,
  AccountPoc,
  AccountDocument,
  serviceCodesService,
  ServiceCode,
  referenceDataService,
  ReferenceItem,
} from '@/lib/services';
import { casesService, Case } from '@/lib/services';
import { employeesService, Employee } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useModulePermissions } from '@/hooks/usePermission';
import { AccountCustomFieldsTab } from './_components/account-custom-fields-tab';

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  pending: { label: 'Pending', variant: 'warning' as const },
  suspended: { label: 'Suspended', variant: 'danger' as const },
  expired: { label: 'Expired', variant: 'secondary' as const },
};

const caseStatusConfig: Record<
  string,
  { label: string; variant: 'success' | 'warning' | 'secondary' | 'info' | 'danger' }
> = {
  open: { label: 'Open', variant: 'success' },
  in_progress: { label: 'In Progress', variant: 'info' },
  closed: { label: 'Closed', variant: 'secondary' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
};

type TabType =
  | 'overview'
  | 'employees'
  | 'cases'
  | 'contacts'
  | 'billing'
  | 'reports'
  | 'documents'
  | 'custom-fields';

export default function AccountDetailPage() {
  const params = useParams();
  const accountId = params.id as string;

  const { addToast } = useToast();
  // TC-7.2: Gate action buttons by granular module permissions
  const { canCreate, canUpdate } = useModulePermissions('account_management');
  const { canCreate: canCreateCase } = useModulePermissions('session_log');

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [account, setAccount] = useState<Account | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [pocs, setPocs] = useState<AccountPoc[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);
  const [modalityItems, setModalityItems] = useState<ReferenceItem[]>([]);
  const [pocTypes, setPocTypes] = useState<ReferenceItem[]>([]);
  const [parentAccount, setParentAccount] = useState<Account | null>(null);
  const [subAccounts, setSubAccounts] = useState<Account[]>([]);
  const [hierarchyError, setHierarchyError] = useState(false);

  // Documents tab state
  const [documents, setDocuments] = useState<AccountDocument[]>([]);
  const [accountEmployees, setAccountEmployees] = useState<Employee[]>([]);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(false);
  const [resendingEmployeeId, setResendingEmployeeId] = useState<string | null>(null);
  // Cooldown tracker: employeeId/pocId → remaining seconds
  const [resendCooldowns, setResendCooldowns] = useState<Record<string, number>>({});
  const [resendingPocId, setResendingPocId] = useState<string | null>(null);

  // Billing edit dialog state
  const [editBillingOpen, setEditBillingOpen] = useState(false);
  const [savingBilling, setSavingBilling] = useState(false);

  const [docsLoading, setDocsLoading] = useState(false);
  const [uploadLabel, setUploadLabel] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [docToDelete, setDocToDelete] = useState<AccountDocument | null>(null);
  const [deletingDoc, setDeletingDoc] = useState(false);
  const [editingLabelDoc, setEditingLabelDoc] = useState<AccountDocument | null>(null);
  const [editingLabelValue, setEditingLabelValue] = useState('');
  const [savingLabel, setSavingLabel] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Guards fetchHierarchy() (the manual retry handler) against stale state
  // updates if the component unmounts during a slow network call.
  const fetchHierarchyCancelledRef = useRef(false);

  const MODALITY_LABELS: Record<string, string> = {
    face_to_face: 'F2F',
    online: 'Online',
    pv_office: 'PV Office',
    client_office: 'Client Site',
  };
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Tick down resend cooldowns every second
  useEffect(() => {
    const hasActive = Object.values(resendCooldowns).some((v) => v > 0);
    if (!hasActive) return;
    const timer = setInterval(() => {
      setResendCooldowns((prev) => {
        const next: Record<string, number> = {};
        for (const [k, v] of Object.entries(prev)) {
          if (v > 1) next[k] = v - 1;
          // drop entries that reach 0
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldowns]);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [accountRes, contractsRes, pocsRes, casesRes] = await Promise.all([
          accountsService.getById(accountId),
          accountsService.getContracts(accountId),
          accountsService.getPocs(accountId),
          casesService.getByAccount(accountId, { limit: 5 }),
        ]);
        if (!cancelled) {
          setAccount(accountRes.data.data);
          setContracts(contractsRes.data.data);
          setPocs(pocsRes.data.data);
          setCases(casesRes.data.data);
        }

        // Fetch service codes non-fatally for contract service type display
        try {
          const scPage1 = await serviceCodesService.list({ page: 1, limit: 100 });
          const allSc = [...scPage1.data.data];
          if (scPage1.data.meta.total > 100) {
            const scPage2 = await serviceCodesService.list({ page: 2, limit: 100 });
            allSc.push(...scPage2.data.data);
          }
          if (!cancelled) setServiceCodes(allSc.filter((sc) => sc.isActive));
        } catch {
          // service codes unavailable — display falls back to UUID prefix
        }

        try {
          const modalityRes = await referenceDataService.getByCategory('modality');
          if (!cancelled) setModalityItems(modalityRes.data.data.filter((m) => m.isActive));
        } catch {
          /* modality ref data unavailable */
        }

        try {
          const pocTypesRes = await referenceDataService.getByCategory('poc_type');
          if (!cancelled) setPocTypes(pocTypesRes.data.data);
        } catch {
          /* poc_type ref data unavailable — label falls back to raw value */
        }

        try {
          const hierarchyRes = await accountsService.getHierarchy(accountId);
          if (!cancelled) {
            const h = hierarchyRes.data.data;
            setParentAccount(h.parentAccount);
            setSubAccounts(h.subAccounts);
            setHierarchyError(false);
          }
        } catch {
          // Issue 3: Track the failure so the Sub-Accounts card can surface a
          // retry affordance instead of silently rendering "No sub-accounts yet."
          if (!cancelled) setHierarchyError(true);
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
      fetchHierarchyCancelledRef.current = true;
    };
  }, [accountId]);

  // Issue 3: Standalone function so the Sub-Accounts card retry button can call it.
  // Uses a ref-based cancelled flag so concurrent-mode unmounts during slow
  // network calls don't produce stale-update warnings.
  const fetchHierarchy = async () => {
    fetchHierarchyCancelledRef.current = false;
    try {
      const hierarchyRes = await accountsService.getHierarchy(accountId);
      const h = hierarchyRes.data.data;
      if (fetchHierarchyCancelledRef.current) return;
      setParentAccount(h.parentAccount);
      setSubAccounts(h.subAccounts);
      setHierarchyError(false);
    } catch {
      if (fetchHierarchyCancelledRef.current) return;
      setHierarchyError(true);
    }
  };

  const fetchDocuments = async () => {
    setDocsLoading(true);
    try {
      const res = await accountsService.listDocuments(accountId);
      // Backend wraps list in { data: [...] } via TransformInterceptor
      const raw = res.data as { data?: AccountDocument[] } | AccountDocument[];
      setDocuments(Array.isArray(raw) ? raw : ((raw as { data?: AccountDocument[] }).data ?? []));
    } catch {
      addToast({ type: 'error', title: 'Failed to load documents' });
    } finally {
      setDocsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'documents' && accountId) {
      void fetchDocuments();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, accountId]);

  // Fetch employees when tab becomes active
  useEffect(() => {
    if (activeTab !== 'employees' || !accountId) return;
    let cancelled = false;
    const fetchEmployees = async () => {
      setIsLoadingEmployees(true);
      try {
        const res = await employeesService.getByAccount(accountId, { limit: 50 });
        if (!cancelled) setAccountEmployees(res.data.data);
      } catch {
        // silent — employee list is supplementary
      } finally {
        if (!cancelled) setIsLoadingEmployees(false);
      }
    };
    void fetchEmployees();
    return () => {
      cancelled = true;
    };
  }, [activeTab, accountId]);

  const handleUpload = async () => {
    if (!uploadFile) {
      addToast({ type: 'warning', title: 'Select a file first' });
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      // label must come BEFORE file in the multipart stream so that
      // @fastify/multipart's req.file() can read it from file.fields
      // (only fields sent before the file part are available there).
      formData.append('label', uploadLabel.trim() || uploadFile.name);
      formData.append('file', uploadFile);
      await accountsService.uploadDocument(accountId, formData);
      addToast({ type: 'success', title: 'Document uploaded' });
      setUploadFile(null);
      setUploadLabel('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      await fetchDocuments();
    } catch (err) {
      addToast({ type: 'error', title: 'Upload failed', message: getErrorMessage(err) });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDoc = async () => {
    if (!docToDelete) return;
    setDeletingDoc(true);
    try {
      await accountsService.deleteDocument(accountId, docToDelete.id);
      addToast({ type: 'success', title: 'Document deleted' });
      setDocToDelete(null);
      await fetchDocuments();
    } catch (err) {
      addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) });
    } finally {
      setDeletingDoc(false);
    }
  };

  const handleSaveLabel = async () => {
    if (!editingLabelDoc || !editingLabelValue.trim()) return;
    setSavingLabel(true);
    try {
      await accountsService.updateDocumentLabel(accountId, editingLabelDoc.id, editingLabelValue);
      addToast({ type: 'success', title: 'Label updated' });
      setEditingLabelDoc(null);
      setEditingLabelValue('');
      await fetchDocuments();
    } catch (err) {
      addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) });
    } finally {
      setSavingLabel(false);
    }
  };

  const formatFileSize = (bytes: number | null): string => {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (mimeType: string | null): React.ReactNode => {
    const mt = mimeType ?? '';
    if (mt.includes('pdf'))
      return (
        <svg className="h-5 w-5 text-auburn" fill="currentColor" viewBox="0 0 24 24">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v7h7v9H6z" />
        </svg>
      );
    if (mt.includes('word') || mt.includes('msword'))
      return (
        <svg className="h-5 w-5 text-moonstone" fill="currentColor" viewBox="0 0 24 24">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v7h7v9H6z" />
        </svg>
      );
    if (mt.includes('sheet') || mt.includes('excel') || mt.includes('csv'))
      return (
        <svg className="h-5 w-5 text-forest" fill="currentColor" viewBox="0 0 24 24">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v7h7v9H6z" />
        </svg>
      );
    if (mt.startsWith('image/'))
      return (
        <svg className="h-5 w-5 text-bronze" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      );
    return (
      <svg
        className="h-5 w-5 text-secondary-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      </svg>
    );
  };

  // TC-7.2: Gate sub-account creation by account_management:create permission.
  const canCreateAccount = canCreate;

  const handleExport = () => {
    addToast({
      type: 'info',
      title: 'Coming soon',
      message: 'Employee export is not yet available. This feature is planned for a future sprint.',
    });
  };

  // Billing edit form (RHF instance lives outside the dialog so state persists across open/close)
  const { formRef: billingFormRef, onValidationError: onBillingValidationError } =
    useFormValidation();
  const billingForm = useForm<BillingEditInput>({
    resolver: zodResolver(billingEditSchema),
    mode: 'onTouched',
  });
  const billingWatchSameAsMailing = billingForm.watch('billingSameAsMailing', true);

  const openBillingEdit = () => {
    if (!account) return;
    billingForm.reset({
      tin: account.tin || '',
      vatStatus:
        (account.vatStatus as
          | 'vat_registered'
          | 'non_vat'
          | 'vat_exempt'
          | 'zero_rated'
          | undefined) || undefined,
      birExemptionCertRef: account.birExemptionCertRef || '',
      billingSameAsMailing: account.billingSameAsMailing ?? true,
      billingAddress: account.billingAddress || '',
      billingCity: account.billingCity || '',
      billingState: account.billingState || '',
      billingZipCode: account.billingZipCode || '',
      billingCountry: account.billingCountry || '',
    });
    setEditBillingOpen(true);
  };

  const handleBillingSave = async (data: BillingEditInput) => {
    if (!account) return;
    setSavingBilling(true);
    try {
      const res = await accountsService.update(account.id, {
        tin: data.tin || undefined,
        vatStatus: data.vatStatus || undefined,
        birExemptionCertRef: data.birExemptionCertRef || undefined,
        billingSameAsMailing: data.billingSameAsMailing,
        billingAddress: data.billingAddress || undefined,
        billingCity: data.billingCity || undefined,
        billingState: data.billingState || undefined,
        billingZipCode: data.billingZipCode || undefined,
        billingCountry: data.billingCountry || undefined,
      });
      setAccount(res.data.data);
      setEditBillingOpen(false);
      addToast({
        type: 'success',
        title: 'Billing updated',
        message: 'Billing information has been saved.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Save failed', message: getErrorMessage(err) });
    } finally {
      setSavingBilling(false);
    }
  };

  const handleResendInvite = async (employeeId: string) => {
    // Prevent double-clicks — check UI cooldown before even calling API
    if ((resendCooldowns[employeeId] ?? 0) > 0) return;

    setResendingEmployeeId(employeeId);
    try {
      await employeesService.sendCredentials(employeeId);
      // Start 60s cooldown immediately on success
      setResendCooldowns((prev) => ({ ...prev, [employeeId]: 60 }));
      addToast({
        type: 'success',
        title: 'Invite resent',
        message: 'A new welcome email with temporary credentials has been sent.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setResendingEmployeeId(null);
    }
  };

  const handleResendPocInvite = async (pocId: string) => {
    if ((resendCooldowns[pocId] ?? 0) > 0) return;
    setResendingPocId(pocId);
    try {
      await accountsService.sendPocCredentials(accountId, pocId);
      setResendCooldowns((prev) => ({ ...prev, [pocId]: 60 }));
      addToast({
        type: 'success',
        title: 'Invite resent',
        message: 'A new welcome email with temporary credentials has been sent.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setResendingPocId(null);
    }
  };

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

  if (error || !account) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error || 'Account not found'}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  const status = account.isActive ? statusConfig.active : statusConfig.expired;

  const activeContract = contracts.find((c) => c.status === 'active') ?? contracts[0] ?? null;

  // Contract display helpers
  const getScName = (id: string) => {
    const sc = serviceCodes.find((s) => s.id === id);
    return sc ? sc.name : id.slice(0, 8) + '…';
  };
  const fmtFreq = (v: string | null) => {
    if (!v) return null;
    return (
      {
        monthly: 'Monthly',
        quarterly: 'Quarterly',
        semi_annual: 'Semi-Annual',
        annual: 'Annual',
        one_time: 'One-Time',
      }[v] ?? v
    );
  };
  const fmtTiming = (v: string | null) => {
    if (!v) return null;
    return v === 'advance' ? 'In Advance' : v === 'arrears' ? 'In Arrears' : v;
  };
  const fmtRateType = (v: string | null) => {
    if (!v) return null;
    if (v === 'pepm') return 'PEPM';
    if (v === 'monthly_fee') return 'Monthly Flat';
    if (v.startsWith('tiered_headcount')) return 'Tiered (Headcount)';
    if (v.startsWith('tiered_utilization')) return 'Tiered (Utilization)';
    return v;
  };
  const contractStatusConfig: Record<
    string,
    { label: string; variant: 'success' | 'warning' | 'secondary' | 'danger' }
  > = {
    active: { label: 'Active', variant: 'success' },
    pending: { label: 'Pending', variant: 'warning' },
    expired: { label: 'Expired', variant: 'secondary' },
    draft: { label: 'Draft', variant: 'warning' },
    terminated: { label: 'Terminated', variant: 'danger' },
  };
  const contractedHeadcount = activeContract?.contractedHeadcount ?? 0;
  const getPocTypeLabel = (value: string) =>
    pocTypes.find((t) => t.value === value)?.label ?? value;

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'employees', label: 'Employees' },
    { id: 'cases', label: 'Cases' },
    { id: 'contacts', label: 'Contacts' },
    { id: 'billing', label: 'Billing' },
    { id: 'reports', label: 'Reports' },
    { id: 'documents', label: 'Documents' },
    { id: 'custom-fields', label: 'Custom Fields' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={account.name}
        description={`${account.industry || 'N/A'} - ${contractedHeadcount} employees`}
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          ...(parentAccount
            ? [{ label: parentAccount.name, href: `/dashboard/accounts/${parentAccount.id}` }]
            : []),
          { label: account.name },
        ]}
        actions={
          <div className="flex gap-3">
            {/* NOTE: Delete button removed. If re-enabled, it must be a SOFT delete
                (set isActive=false / archive) — never a hard delete. The backend
                endpoint is accountsService.archive(), not a destructive DELETE. */}
            {canUpdate && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/dashboard/accounts/${accountId}/edit`}>
                  <svg
                    className="mr-2 h-4 w-4"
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
                  Edit Account
                </Link>
              </Button>
            )}
            {/* Issue 4: Only show to roles that can call POST /api/v1/accounts.
                Issue 7: Standardised to plus icon (same as the card header button). */}
            {canCreateAccount && !account.parentAccountId && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/dashboard/accounts/new?parentAccountId=${accountId}`}>
                  <svg
                    className="mr-2 h-4 w-4"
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
                  Add Sub-Account
                </Link>
              </Button>
            )}
          </div>
        }
      />

      {/* Sub-Account Selector */}
      {(subAccounts.length > 0 || account.parentAccountId) && (
        <SubAccountSelector
          currentAccountId={accountId}
          parentAccount={parentAccount}
          subAccounts={subAccounts}
          isSubAccount={!!account.parentAccountId}
        />
      )}

      {/* Status & Stats Bar */}
      <div className="flex flex-wrap items-center gap-4">
        <Badge variant={status.variant}>{status.label}</Badge>
        {account.parentAccountId && <Badge variant="info">Sub-Account</Badge>}
        {activeContract && (
          <span className="text-sm text-secondary-500">
            Contract: {new Date(activeContract.startDate).toLocaleDateString()} -{' '}
            {new Date(activeContract.endDate).toLocaleDateString()}
          </span>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Contracted Headcount</p>
          <p className="text-2xl font-bold text-secondary-900">{contractedHeadcount}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active Cases</p>
          <p className="text-2xl font-bold text-primary-600">
            {cases.filter((c) => c.status === 'open' || c.status === 'in_progress').length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Contracts</p>
          <p className="text-2xl font-bold text-secondary-900">{contracts.length}</p>
        </Card>
        <Link
          href={`/dashboard/accounts/${accountId}/pocs`}
          className="block transition-transform hover:scale-[1.02]"
        >
          <Card padding="md">
            <p className="text-sm text-secondary-500">POCs</p>
            <p className="text-2xl font-bold text-success-600">{pocs.length}</p>
          </Card>
        </Link>
      </div>

      {/* Tabs */}
      <div className="border-b-2 border-secondary-100">
        <nav className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                '-mb-0.5 border-b-2 pb-3 text-sm font-medium transition-all duration-200',
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-secondary-500 hover:text-secondary-700',
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Company Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Company Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Company Name</p>
                  <p className="font-medium text-secondary-900">{account.name}</p>
                </div>
                {account.companyAliases && account.companyAliases.length > 0 && (
                  <div>
                    <p className="text-sm text-secondary-500">Company Aliases</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {account.companyAliases.map((alias, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center rounded-lg border-2 border-primary-200 bg-primary-50 px-2 py-0.5 text-sm font-medium text-primary-700"
                        >
                          {alias}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-sm text-secondary-500">Industry</p>
                  <p className="text-secondary-900">{account.industry || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Company Code</p>
                  <p className="font-mono text-secondary-900">{account.companyCode ?? '—'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Account Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Created</p>
                  <p className="text-secondary-900">
                    {new Date(account.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Last Updated</p>
                  <p className="text-secondary-900">
                    {new Date(account.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Contracted Headcount</p>
                  <p className="text-secondary-900">{contractedHeadcount}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Organization Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Organization Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Account Type</p>
                  <p className="text-secondary-900">{account.accountType || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Alias</p>
                  <p className="text-secondary-900">{account.alias || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Inception Date</p>
                  <p className="text-secondary-900">
                    {account.inceptionDate
                      ? new Date(account.inceptionDate).toLocaleDateString()
                      : 'N/A'}
                  </p>
                </div>
                {account.terminationDate && !isNaN(Date.parse(account.terminationDate)) && (
                  <div>
                    <p className="text-sm text-secondary-500">Termination Date</p>
                    <p className="text-secondary-900">
                      {new Date(account.terminationDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-secondary-500">Infomercials Format</p>
                  <p className="text-secondary-900">{account.infomercialsFormat || 'N/A'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Management */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Management</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Manager ID</p>
                  {account.managerId ? (
                    <TextLink
                      href={`/dashboard/users/${account.managerId}`}
                      className="inline-flex items-center gap-1 font-mono text-xs"
                    >
                      {account.managerId}
                      <svg
                        className="h-3 w-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                        />
                      </svg>
                    </TextLink>
                  ) : (
                    <p className="font-mono text-xs text-secondary-900">N/A</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact & Address */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Contact & Address</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
                <div>
                  <p className="text-sm text-secondary-500">Address</p>
                  <p className="text-secondary-900">{account.address || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">City</p>
                  <p className="text-secondary-900">{account.city || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">State</p>
                  <p className="text-secondary-900">{account.state || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Country</p>
                  <p className="text-secondary-900">{account.country || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Phone</p>
                  <p className="text-secondary-900">{account.phone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Email</p>
                  <p className="text-secondary-900">{account.email || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Website</p>
                  <p className="text-secondary-900">{account.website || 'N/A'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Active Contract / No-Contract CTA */}
          {activeContract ? (
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <CardTitle className="text-base">Active Contract</CardTitle>
                <Link
                  href={`/dashboard/accounts/${accountId}/contracts/${activeContract.id}/edit`}
                  className="text-xs font-medium text-primary-600 hover:underline"
                >
                  Edit
                </Link>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Contract number + badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-secondary-600">
                    {activeContract.contractNumber}
                  </span>
                  {(() => {
                    const cs = contractStatusConfig[activeContract.status] ?? {
                      label: activeContract.status,
                      variant: 'secondary' as const,
                    };
                    return <Badge variant={cs.variant}>{cs.label}</Badge>;
                  })()}
                  {activeContract.isExtension && (
                    <span className="rounded-full bg-moonstone/15 px-2 py-0.5 text-[11px] font-semibold text-moonstone">
                      Extension
                    </span>
                  )}
                  {activeContract.premiumAccess && (
                    <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[11px] font-semibold text-primary-700">
                      Premium Access
                    </span>
                  )}
                  {activeContract.dataDestructionRequired && (
                    <span className="rounded-full bg-warning-100 px-2 py-0.5 text-[11px] font-semibold text-warning-700">
                      Data Destruction
                      {activeContract.retentionPeriodMonths
                        ? ` · ${activeContract.retentionPeriodMonths}mo`
                        : ''}
                    </span>
                  )}
                </div>

                {/* Plan type + period */}
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <p className="font-semibold text-secondary-900">
                    {activeContract.programType
                      ? activeContract.programType.charAt(0).toUpperCase() +
                        activeContract.programType.slice(1)
                      : 'N/A'}
                  </p>
                  <span className="text-xs text-secondary-400">
                    {new Date(activeContract.startDate).toLocaleDateString()} –{' '}
                    {new Date(activeContract.endDate).toLocaleDateString()}
                  </span>
                </div>

                {/* Sessions KPI bar */}
                <div className="flex items-center gap-4 rounded-xl border-2 border-secondary-100 bg-secondary-50/40 px-4 py-3">
                  <div>
                    <p className="text-xs text-secondary-400">Sessions Used / Limit</p>
                    <p className="text-lg font-bold tabular-nums text-secondary-900">
                      {activeContract.sessionsUsed}
                      <span className="text-sm font-medium text-secondary-400">
                        {' '}
                        / {activeContract.sessionLimit}
                      </span>
                    </p>
                  </div>
                  <div className="border-l-2 border-secondary-200 pl-4">
                    <p className="text-xs text-secondary-400">Headcount</p>
                    <p className="text-lg font-bold tabular-nums text-secondary-900">
                      {activeContract.contractedHeadcount.toLocaleString()}
                    </p>
                  </div>
                  {activeContract.rate !== null && (
                    <div className="border-l-2 border-secondary-200 pl-4">
                      <p className="text-xs text-secondary-400">Rate</p>
                      <p className="text-sm font-semibold text-secondary-900">
                        {activeContract.currency}{' '}
                        {Number(activeContract.rate).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                      {activeContract.rateType && (
                        <p className="text-xs text-secondary-400">
                          {fmtRateType(activeContract.rateType)}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Detail grid */}
                <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                  {/* Coverage */}
                  <div>
                    <p className="text-xs text-secondary-400">Coverage</p>
                    <div className="mt-0.5 flex flex-wrap gap-1">
                      <span className="rounded-xl bg-secondary-100 px-1.5 py-0.5 text-xs font-medium text-secondary-700">
                        Employees
                      </span>
                      {activeContract.dependentsIncluded && (
                        <span className="rounded-xl bg-secondary-100 px-1.5 py-0.5 text-xs font-medium text-secondary-700">
                          Dependents
                        </span>
                      )}
                      {(activeContract.postEmploymentDays ?? 0) > 0 && (
                        <span className="rounded-xl bg-secondary-100 px-1.5 py-0.5 text-xs font-medium text-secondary-700">
                          Separated ({activeContract.postEmploymentDays}d)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Billing */}
                  {(activeContract.billingFrequency || activeContract.billingTiming) && (
                    <div>
                      <p className="text-xs text-secondary-400">Billing</p>
                      <p className="text-sm font-medium text-secondary-900">
                        {[
                          fmtFreq(activeContract.billingFrequency),
                          fmtTiming(activeContract.billingTiming),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  )}

                  {/* Post-employment sessions */}
                  {activeContract.postEmploymentSessionsAllowed !== null &&
                    activeContract.postEmploymentSessionsAllowed !== undefined && (
                      <div>
                        <p className="text-xs text-secondary-400">Post-Employment Sessions</p>
                        <p className="text-sm font-medium text-secondary-900">
                          {activeContract.postEmploymentSessionsAllowed}
                        </p>
                      </div>
                    )}

                  {/* Cases completion window */}
                  {activeContract.casesCompletionWindowMonths !== null &&
                    activeContract.casesCompletionWindowMonths !== undefined && (
                      <div>
                        <p className="text-xs text-secondary-400">Cases Window</p>
                        <p className="text-sm font-medium text-secondary-900">
                          {activeContract.casesCompletionWindowMonths} mo
                        </p>
                      </div>
                    )}

                  {/* Mobilization fee */}
                  {activeContract.mobilizationFee !== null &&
                    activeContract.mobilizationFee !== undefined && (
                      <div>
                        <p className="text-xs text-secondary-400">Mobilization Fee</p>
                        <p className="text-sm font-medium text-secondary-900">
                          {activeContract.currency}{' '}
                          {Number(activeContract.mobilizationFee).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      </div>
                    )}
                </div>

                {/* Service type allocations */}
                {activeContract.serviceTypeAllocations &&
                  activeContract.serviceTypeAllocations.length > 0 && (
                    <div className="overflow-hidden rounded-xl border-2 border-secondary-100">
                      <div className="border-b-2 border-secondary-100 bg-secondary-50/60 px-4 py-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-secondary-500">
                          Service Types ({activeContract.serviceTypeAllocations.length})
                        </p>
                      </div>
                      <div className="divide-y divide-secondary-100">
                        {activeContract.serviceTypeAllocations.map((alloc, idx) => {
                          const activeModalities: string[] =
                            alloc.modalities && alloc.modalities.length > 0
                              ? alloc.modalities
                              : alloc.modality === 'both'
                                ? ['face_to_face', 'online']
                                : alloc.modality
                                  ? [alloc.modality]
                                  : [];
                          const modalityLabel =
                            activeModalities
                              .map(
                                (v) =>
                                  modalityItems.find((m) => m.value === v)?.label ??
                                  MODALITY_LABELS[v] ??
                                  v,
                              )
                              .join(' + ') || '—';
                          const sessionLabel =
                            alloc.sessionLimit === null
                              ? '∞ Unlimited'
                              : `${alloc.sessionLimit} ${alloc.billingType === 'ppu' ? 'cap' : 'included'}`;
                          return (
                            <div
                              key={idx}
                              className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5"
                            >
                              <p className="min-w-[120px] text-sm font-medium text-secondary-800">
                                {getScName(alloc.serviceCodeId)}
                              </p>
                              <span className="rounded-xl bg-secondary-100 px-2 py-0.5 text-xs text-secondary-600">
                                {modalityLabel}
                              </span>
                              <span
                                className={cn(
                                  'rounded-xl px-2 py-0.5 text-xs font-semibold',
                                  alloc.billingType === 'ppu'
                                    ? 'bg-bronze/10 text-bronze'
                                    : 'bg-primary-100 text-primary-700',
                                )}
                              >
                                {alloc.billingType === 'ppu' ? 'PPU' : 'Plan'}
                              </span>
                              <span className="text-xs text-secondary-600">{sessionLabel}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {/* Link to full contracts page */}
                <div className="pt-1">
                  <Link
                    href={`/dashboard/accounts/${accountId}/contracts`}
                    className="text-xs font-medium text-secondary-400 hover:text-primary-600"
                  >
                    View all contracts →
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="lg:col-span-2">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <svg
                  className="mb-4 h-12 w-12 text-secondary-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p className="mb-1 text-sm font-semibold text-secondary-700">No contracts yet</p>
                <p className="mb-4 text-xs text-secondary-400">
                  Create the first contract for this account to get started.
                </p>
                <Button size="sm" asChild>
                  <Link href={`/dashboard/accounts/${accountId}/contracts`}>
                    <svg
                      className="mr-2 h-4 w-4"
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
                    New Contract
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Quick Links */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Links</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <TextLink
                  href={`/dashboard/accounts/${accountId}/contracts`}
                  variant="arrow"
                  className="block"
                >
                  Contracts
                </TextLink>
                <TextLink
                  href={`/dashboard/accounts/${accountId}/pocs`}
                  variant="arrow"
                  className="block"
                >
                  Points of Contact
                </TextLink>
                <TextLink
                  href={`/dashboard/accounts/${accountId}/headcount`}
                  variant="arrow"
                  className="block"
                >
                  Headcount History
                </TextLink>
                <TextLink
                  href={`/dashboard/accounts/${accountId}/program-scope`}
                  variant="arrow"
                  className="block"
                >
                  Program Scope
                </TextLink>
              </div>
            </CardContent>
          </Card>

          {/* Sub-Accounts */}
          {!account.parentAccountId && (
            <Card className="lg:col-span-3">
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base">Sub-Accounts</CardTitle>
                  {subAccounts.length > 0 && (
                    <Badge variant="secondary">{subAccounts.length}</Badge>
                  )}
                </div>
                {/* Issue 4: Only shown to roles allowed by the backend POST guard. */}
                {canCreateAccount && (
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/dashboard/accounts/new?parentAccountId=${accountId}`}>
                      <svg
                        className="mr-2 h-4 w-4"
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
                      Add Sub-Account
                    </Link>
                  </Button>
                )}
              </CardHeader>
              <CardContent className="p-0">
                {/* Issue 3: Surface a retry affordance when the hierarchy fetch failed
                    so ops staff aren't silently shown "No sub-accounts yet." on API errors. */}
                {hierarchyError ? (
                  <div className="flex items-center gap-2 px-6 py-4 text-sm text-warning-600">
                    <svg
                      className="h-4 w-4 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                      />
                    </svg>
                    <span>Failed to load sub-accounts.</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => void fetchHierarchy()}
                      className="ml-1"
                    >
                      Retry
                    </Button>
                  </div>
                ) : subAccounts.length > 0 ? (
                  <div className="divide-y divide-secondary-100">
                    {subAccounts.map((sub) => (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
                      >
                        <div>
                          <TextLink href={`/dashboard/accounts/${sub.id}`} className="font-medium">
                            {sub.name}
                          </TextLink>
                          {sub.companyCode && (
                            <p className="font-mono text-sm text-secondary-500">
                              {sub.companyCode}
                            </p>
                          )}
                        </div>
                        <Badge variant={sub.isActive ? 'success' : 'secondary'}>
                          {sub.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 py-8">
                    <p className="text-secondary-500">No sub-accounts yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Recent Cases */}
          <Card className="lg:col-span-3">
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <CardTitle className="text-base">Recent Cases</CardTitle>
              <TextLink
                href={`/dashboard/cases?account=${accountId}`}
                variant="arrow"
                className="mt-0.5 shrink-0 text-xs"
              >
                View all
              </TextLink>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-secondary-100">
                {cases.length > 0 ? (
                  cases.map((caseItem) => {
                    const caseStatus = caseStatusConfig[caseItem.status] ?? {
                      label: caseItem.status,
                      variant: 'secondary' as const,
                    };
                    return (
                      <div
                        key={caseItem.id}
                        className="px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div>
                              <TextLink
                                href={`/dashboard/cases/${caseItem.id}`}
                                className="font-medium"
                              >
                                {caseItem.caseNumber}
                              </TextLink>
                              <p className="text-sm text-secondary-500">{caseItem.summary}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge variant={caseStatus.variant}>{caseStatus.label}</Badge>
                            <p className="mt-1 text-xs text-secondary-400">
                              {new Date(caseItem.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="px-6 py-8 text-center text-secondary-500">
                    No cases found for this account.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'employees' && (
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <CardTitle className="text-base">Employees ({accountEmployees.length})</CardTitle>
            <div className="flex gap-3">
              {canCreate && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/dashboard/employees/bulk-upload?accountId=${accountId}`}>
                    Import
                  </Link>
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={handleExport}>
                Export
              </Button>
              {canCreate && (
                <Button size="sm" asChild>
                  <Link href={`/dashboard/employees/new?accountId=${accountId}`}>Add Employee</Link>
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoadingEmployees ? (
              <div className="space-y-3 p-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-12 animate-pulse rounded-xl bg-secondary-100" />
                ))}
              </div>
            ) : accountEmployees.length === 0 ? (
              <p className="px-6 py-8 text-center text-secondary-500">
                No employees registered under this account yet.
              </p>
            ) : (
              <div className="divide-y divide-secondary-100">
                {accountEmployees.map((emp) => (
                  <div
                    key={emp.id}
                    className="flex items-center justify-between px-6 py-3 transition-colors hover:bg-secondary-50/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-50 text-xs font-semibold text-primary-600">
                        {emp.firstName?.[0]}
                        {emp.lastName?.[0]}
                      </div>
                      <div>
                        <TextLink
                          href={`/dashboard/employees/${emp.id}`}
                          className="text-sm font-medium"
                        >
                          {emp.firstName} {emp.lastName}
                        </TextLink>
                        <p className="text-xs text-secondary-500">
                          {emp.employeeNumber} · {emp.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {(emp.position || emp.department) && (
                        <span className="text-xs text-secondary-400">
                          {emp.position || emp.department}
                        </span>
                      )}
                      {emp.status === 'pending' && emp.email && (
                        <Button
                          variant="outline"
                          size="xs"
                          disabled={
                            resendingEmployeeId === emp.id || (resendCooldowns[emp.id] ?? 0) > 0
                          }
                          onClick={() => void handleResendInvite(emp.id)}
                        >
                          {resendingEmployeeId === emp.id
                            ? 'Sending...'
                            : (resendCooldowns[emp.id] ?? 0) > 0
                              ? `Resend in ${resendCooldowns[emp.id]}s`
                              : 'Resend Invite'}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'cases' && (
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <CardTitle className="text-base">All Cases</CardTitle>
            {canCreateCase && (
              <Button size="sm" asChild>
                <Link href="/dashboard/cases/new">Create Case</Link>
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <p className="py-8 text-center text-secondary-500">
              Full case history would be displayed here with filtering by status, type, and date
              range.
            </p>
          </CardContent>
        </Card>
      )}

      {activeTab === 'contacts' && (
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <CardTitle className="text-base">Points of Contact ({pocs.length})</CardTitle>
            <Button size="sm" asChild>
              <Link href={`/dashboard/accounts/${accountId}/pocs`}>
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Manage POCs
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {pocs.length > 0 ? (
                pocs.map((poc) => (
                  <div
                    key={poc.id}
                    className="flex items-center justify-between px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
                  >
                    <div>
                      <p className="font-medium text-secondary-900">
                        {poc.firstName} {poc.lastName}
                      </p>
                      <p className="text-sm text-secondary-500">
                        {poc.designation ? getPocTypeLabel(poc.designation) : 'No type set'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-secondary-900">{poc.email}</p>
                      <p className="text-sm text-secondary-500">{poc.phone || 'No phone'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {poc.status === 'pending' && poc.email && (
                        <Button
                          variant="outline"
                          size="xs"
                          disabled={resendingPocId === poc.id || (resendCooldowns[poc.id] ?? 0) > 0}
                          onClick={() => void handleResendPocInvite(poc.id)}
                        >
                          {resendingPocId === poc.id
                            ? 'Sending...'
                            : (resendCooldowns[poc.id] ?? 0) > 0
                              ? `Resend in ${resendCooldowns[poc.id]}s`
                              : 'Resend Invite'}
                        </Button>
                      )}
                      <Badge
                        variant={
                          poc.status === 'active'
                            ? 'success'
                            : poc.status === 'pending'
                              ? 'warning'
                              : 'secondary'
                        }
                      >
                        {poc.status || (poc.isActive ? 'active' : 'inactive')}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center gap-3 py-8">
                  <p className="text-secondary-500">No points of contact yet.</p>
                  <Button size="sm" asChild>
                    <Link href={`/dashboard/accounts/${accountId}/pocs`}>Add First POC</Link>
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'billing' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Billing Information</CardTitle>
              {canUpdate && (
                <Button size="sm" variant="outline" onClick={openBillingEdit}>
                  Edit Billing Info
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">TIN</p>
                  <p className="text-secondary-900">{account.tin || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">VAT Status</p>
                  <p className="text-secondary-900">
                    {account.vatStatus
                      ? account.vatStatus
                          .replace(/_/g, ' ')
                          .replace(/\b\w/g, (c) => c.toUpperCase())
                      : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">BIR Exemption Certificate Ref</p>
                  <p className="text-secondary-900">{account.birExemptionCertRef || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Billing Same as Mailing</p>
                  <p className="text-secondary-900">
                    {account.billingSameAsMailing ? 'Yes' : 'No'}
                  </p>
                </div>
                {!account.billingSameAsMailing && (
                  <div>
                    <p className="text-sm text-secondary-500">Billing Address</p>
                    <p className="text-secondary-900">
                      {[
                        account.billingAddress,
                        account.billingCity,
                        account.billingState,
                        account.billingZipCode,
                        account.billingCountry,
                      ]
                        .filter(Boolean)
                        .join(', ') || 'N/A'}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="py-8 text-center text-secondary-500">
                Invoice history would be displayed here.
              </p>
            </CardContent>
          </Card>

          {/* Edit Billing Info Dialog */}
          <Dialog open={editBillingOpen} onOpenChange={setEditBillingOpen}>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Edit Billing Information</DialogTitle>
                <DialogDescription>
                  Update tax and billing address details for this account.
                </DialogDescription>
              </DialogHeader>
              <form
                ref={billingFormRef}
                onSubmit={billingForm.handleSubmit(handleBillingSave, onBillingValidationError)}
                noValidate
              >
                <div className="grid grid-cols-1 gap-4 py-4 md:grid-cols-2">
                  <Input
                    label="Tax ID / TIN"
                    placeholder="XXX-XXX-XXX-XXX"
                    {...billingForm.register('tin')}
                  />
                  <NativeSelectField label="VAT Status" {...billingForm.register('vatStatus')}>
                    <option value="">Select VAT status</option>
                    <option value="vat_registered">VAT Registered</option>
                    <option value="non_vat">Non-VAT Registered</option>
                    <option value="vat_exempt">VAT-Exempt</option>
                    <option value="zero_rated">Zero-Rated</option>
                  </NativeSelectField>
                  <div className="md:col-span-2">
                    <Input
                      label="BIR Exemption Certificate Ref"
                      placeholder="BIR-2026-XXXX"
                      {...billingForm.register('birExemptionCertRef')}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Checkbox
                      checked={billingWatchSameAsMailing}
                      onCheckedChange={(checked) =>
                        billingForm.setValue('billingSameAsMailing', checked === true)
                      }
                      label="Billing address is same as company address"
                    />
                  </div>
                  {!billingWatchSameAsMailing && (
                    <>
                      <div className="md:col-span-2">
                        <Input
                          label="Billing Address"
                          placeholder="456 Ortigas Ave"
                          {...billingForm.register('billingAddress')}
                        />
                      </div>
                      <Input
                        label="City"
                        placeholder="Pasig"
                        {...billingForm.register('billingCity')}
                      />
                      <Input
                        label="Province / Region"
                        placeholder="Metro Manila"
                        {...billingForm.register('billingState')}
                      />
                      <Input
                        label="ZIP Code"
                        placeholder="1600"
                        {...billingForm.register('billingZipCode')}
                      />
                      <Input label="Country" value="Philippines" disabled readOnly />
                    </>
                  )}
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline" type="button">
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button
                    type="submit"
                    isLoading={savingBilling}
                    loadingText="Saving..."
                    disabled={!billingForm.formState.isDirty}
                  >
                    Save Changes
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {activeTab === 'reports' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Utilization Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="py-8 text-center text-secondary-500">
              Utilization reports and analytics would be displayed here.
            </p>
          </CardContent>
        </Card>
      )}

      {activeTab === 'documents' && (
        <>
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Upload Document</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                {/* File picker */}
                <div className="flex-1">
                  <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                    File
                    <span className="ml-1 text-auburn">*</span>
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.webp,.txt,.csv"
                    onChange={(e) => {
                      const f = e.target.files?.[0] ?? null;
                      setUploadFile(f);
                      if (f && !uploadLabel) setUploadLabel(f.name.replace(/\.[^.]+$/, ''));
                    }}
                    className="block w-full rounded-xl border-2 border-secondary-200 bg-white px-3 py-2 text-sm text-secondary-900 file:mr-3 file:rounded-lg file:border-0 file:bg-primary-50 file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary-700 hover:file:bg-primary-100 focus:border-primary-400 focus:outline-none"
                  />
                  <p className="mt-1 text-xs text-secondary-400">
                    PDF, Word, Excel, PowerPoint, images, CSV — max 25 MB
                  </p>
                </div>

                {/* Label */}
                <div className="flex-1">
                  <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                    Label (display name)
                  </label>
                  <input
                    type="text"
                    value={uploadLabel}
                    onChange={(e) => setUploadLabel(e.target.value)}
                    placeholder="e.g. MOA 2025, NDA – Tela"
                    maxLength={255}
                    className="block w-full rounded-xl border-2 border-secondary-200 bg-white px-3 py-2 text-sm text-secondary-900 placeholder:text-secondary-400 focus:border-primary-400 focus:outline-none"
                  />
                  <p className="mt-1 text-xs text-secondary-400">Leave blank to use the filename</p>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => void handleUpload()}
                  disabled={uploading || !uploadFile}
                  className="shrink-0"
                >
                  {uploading ? (
                    <>
                      <svg className="mr-2 h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8H4z"
                        />
                      </svg>
                      Uploading…
                    </>
                  ) : (
                    <>
                      <svg
                        className="mr-2 h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                        />
                      </svg>
                      Upload
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Document List */}
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <CardTitle className="text-base">
                Documents {documents.length > 0 && `(${documents.length})`}
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={() => void fetchDocuments()}>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {docsLoading ? (
                <div className="divide-y divide-secondary-100">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-4 px-6 py-4">
                      <div className="h-9 w-9 animate-pulse rounded-xl bg-secondary-100" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-48 animate-pulse rounded bg-secondary-100" />
                        <div className="h-3 w-32 animate-pulse rounded bg-secondary-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : documents.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-12">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-50">
                    <svg
                      className="h-7 w-7 text-secondary-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-secondary-500">No documents yet</p>
                  <p className="text-xs text-secondary-400">
                    Upload the first document using the form above.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-secondary-100">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center gap-4 px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
                    >
                      {/* File icon */}
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary-50">
                        {getFileIcon(doc.mimeType)}
                      </div>

                      {/* Info */}
                      <div className="min-w-0 flex-1">
                        {editingLabelDoc?.id === doc.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={editingLabelValue}
                              onChange={(e) => setEditingLabelValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') void handleSaveLabel();
                                if (e.key === 'Escape') {
                                  setEditingLabelDoc(null);
                                  setEditingLabelValue('');
                                }
                              }}
                              maxLength={255}
                              autoFocus
                              className="w-full rounded-lg border-2 border-primary-300 bg-white px-2 py-1 text-sm text-secondary-900 focus:outline-none"
                            />
                            <Button
                              size="xs"
                              variant="primary"
                              onClick={() => void handleSaveLabel()}
                              disabled={savingLabel || !editingLabelValue.trim()}
                            >
                              Save
                            </Button>
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => {
                                setEditingLabelDoc(null);
                                setEditingLabelValue('');
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-baseline gap-2">
                            <p className="truncate font-medium text-secondary-900">{doc.label}</p>
                            <button
                              onClick={() => {
                                setEditingLabelDoc(doc);
                                setEditingLabelValue(doc.label);
                              }}
                              className="shrink-0 text-secondary-400 hover:text-primary-600"
                              title="Edit label"
                            >
                              <svg
                                className="h-3.5 w-3.5"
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
                            </button>
                          </div>
                        )}
                        <p className="mt-0.5 truncate text-xs text-secondary-400">
                          {doc.originalFilename}
                          {' · '}
                          {formatFileSize(doc.fileSize)}
                          {' · '}
                          {new Date(doc.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex shrink-0 items-center gap-2">
                        {/* View — opens inline in new tab */}
                        <a
                          href={accountsService.getDocumentViewUrl(accountId, doc.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-secondary-200 bg-ivory text-secondary-500 transition-all hover:border-primary-300 hover:text-primary-600"
                          title="View"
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
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        </a>
                        {/* Download — forces save-as */}
                        <a
                          href={accountsService.getDocumentDownloadUrl(accountId, doc.id)}
                          download={doc.originalFilename}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-secondary-200 bg-ivory text-secondary-500 transition-all hover:border-primary-300 hover:text-primary-600"
                          title="Download"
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
                              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                            />
                          </svg>
                        </a>
                        {/* Delete */}
                        <button
                          onClick={() => setDocToDelete(doc)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-secondary-200 bg-ivory text-secondary-400 transition-all hover:border-auburn/30 hover:bg-danger-50 hover:text-auburn"
                          title="Delete document"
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
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Delete Confirmation Dialog */}
          <Dialog
            open={!!docToDelete}
            onOpenChange={(open) => {
              if (!open) setDocToDelete(null);
            }}
          >
            <DialogContent size="sm">
              <DialogHeader>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-50">
                  <svg
                    className="h-6 w-6 text-auburn"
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
                </div>
                <DialogTitle>Delete Document?</DialogTitle>
                <DialogDescription>
                  <strong className="text-secondary-900">{docToDelete?.label}</strong> will be
                  permanently removed. This cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button
                  variant="danger"
                  disabled={deletingDoc}
                  onClick={() => void handleDeleteDoc()}
                >
                  {deletingDoc ? 'Deleting…' : 'Delete Document'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}

      {/* Custom Fields tab — account-scoped dropdown values for employee fields */}
      {activeTab === 'custom-fields' && <AccountCustomFieldsTab accountId={accountId} />}
    </div>
  );
}
