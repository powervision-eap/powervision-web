'use client';

import { useState, useEffect, useId } from 'react';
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
  Input,
  Textarea,
  NativeSelectField,
} from '@/components/ui';
import {
  accountsService,
  Account,
  Contract,
  serviceCodesService,
  ServiceCode,
} from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { createContractSchema } from '@/lib/validators/account-schemas';
import { cn } from '@/lib/cn';

// ---------------------------------------------------------------------------
// Tiered rate row
// ---------------------------------------------------------------------------
interface TierRow {
  id: string;
  rangeFrom: string; // utilization %  OR  headcount
  rangeTo: string; // "" = "and above" (open upper bound)
  pepmRate: string; // ₱ per employee per month
  fixedRate: string; // ₱ flat per month — utilization tiers only (optional)
}

// ---------------------------------------------------------------------------
// Service-type allocation row state type
// ---------------------------------------------------------------------------
interface AllocationRow {
  rowId: string; // local React key only
  serviceCodeId: string;
  modalFaceToFace: boolean; // multi-select: can both be true
  faceToFacePrice: number | '';
  modalOnline: boolean;
  onlinePrice: number | '';
  billingType: 'plan' | 'ppu';
  sessionLimit: number | '';
  unlimited: boolean; // true → sessionLimit stored as null
}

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
  const baseId = useId();

  const [showNewContract, setShowNewContract] = useState(false);
  const [dataDestructionChecked, setDataDestructionChecked] = useState(false);
  const [mobFeeEnabled, setMobFeeEnabled] = useState(false);
  const [mobFeeAmount, setMobFeeAmount] = useState('');
  const [mobFeeNotes, setMobFeeNotes] = useState('');
  const [rateType, setRateType] = useState<'pepm' | 'flat' | 'tiered'>('pepm');
  const [tierBasis, setTierBasis] = useState<'utilization' | 'headcount'>('headcount');
  const [headcountRateMode, setHeadcountRateMode] = useState<'pepm' | 'fixed'>('pepm');
  const [planCoverage, setPlanCoverage] = useState({
    employees: false,
    dependents: false,
    separatedEmployees: false,
  });
  const [tiers, setTiers] = useState<TierRow[]>([
    { id: `t-${Date.now()}`, rangeFrom: '', rangeTo: '', pepmRate: '', fixedRate: '' },
  ]);
  const [account, setAccount] = useState<Account | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);
  const [allocations, setAllocations] = useState<AllocationRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Account + contracts are critical — let errors surface to the error UI.
        // Service codes are supplementary (used for the allocation builder) — fetch
        // separately so a permission or network error there never breaks the page.
        const [accountRes, contractsRes] = await Promise.all([
          accountsService.getById(accountId),
          accountsService.getContracts(accountId),
        ]);

        if (!cancelled) {
          setAccount(accountRes.data.data);
          setContracts(contractsRes.data.data);
        }

        // PaginationDto max limit = 100 — fetch page 2 only if total > 100.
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
          // Service codes unavailable (e.g. insufficient permissions) — allocation
          // builder will just show an empty dropdown, page still loads fine.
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

  // ---------------------------------------------------------------------------
  // Allocation row helpers
  // ---------------------------------------------------------------------------
  const addAllocationRow = () => {
    setAllocations((prev) => [
      ...prev,
      {
        rowId: `${Date.now()}-${Math.random()}`,
        serviceCodeId: '',
        modalFaceToFace: true,
        faceToFacePrice: '',
        modalOnline: true,
        onlinePrice: '',
        billingType: 'plan',
        sessionLimit: '',
        unlimited: false,
      },
    ]);
  };

  const removeAllocationRow = (rowId: string) => {
    setAllocations((prev) => prev.filter((r) => r.rowId !== rowId));
  };

  const updateAllocationField = (
    rowId: string,
    field: 'serviceCodeId' | 'sessionLimit' | 'billingType' | 'faceToFacePrice' | 'onlinePrice',
    value: string,
  ) => {
    setAllocations((prev) =>
      prev.map((r) => {
        if (r.rowId !== rowId) return r;
        if (field === 'sessionLimit') {
          return { ...r, sessionLimit: value === '' ? '' : Math.max(0, parseInt(value, 10) || 0) };
        }
        if (field === 'faceToFacePrice') {
          return { ...r, faceToFacePrice: value === '' ? '' : Math.max(0, parseFloat(value) || 0) };
        }
        if (field === 'onlinePrice') {
          return { ...r, onlinePrice: value === '' ? '' : Math.max(0, parseFloat(value) || 0) };
        }
        if (field === 'billingType') {
          return { ...r, billingType: value as 'plan' | 'ppu' };
        }
        return { ...r, serviceCodeId: value };
      }),
    );
  };

  const toggleModality = (rowId: string, mode: 'face_to_face' | 'online') => {
    setAllocations((prev) =>
      prev.map((r) => {
        if (r.rowId !== rowId) return r;
        const next =
          mode === 'face_to_face'
            ? { ...r, modalFaceToFace: !r.modalFaceToFace }
            : { ...r, modalOnline: !r.modalOnline };
        // At least one modality must remain active
        if (!next.modalFaceToFace && !next.modalOnline) return r;
        return next;
      }),
    );
  };

  const toggleUnlimited = (rowId: string) => {
    setAllocations((prev) =>
      prev.map((r) =>
        r.rowId === rowId ? { ...r, unlimited: !r.unlimited, sessionLimit: '' } : r,
      ),
    );
  };

  // ---------------------------------------------------------------------------
  // Tier row helpers
  // ---------------------------------------------------------------------------
  const addTierRow = () =>
    setTiers((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}-${Math.random()}`,
        rangeFrom: '',
        rangeTo: '',
        pepmRate: '',
        fixedRate: '',
      },
    ]);

  const removeTierRow = (id: string) =>
    setTiers((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));

  const updateTierField = (id: string, field: keyof Omit<TierRow, 'id'>, value: string) =>
    setTiers((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));

  /** IDs already chosen in other rows — used to disable options in each dropdown. */
  const selectedServiceCodeIds = new Set(allocations.map((r) => r.serviceCodeId).filter(Boolean));

  const handleCreateContract = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    try {
      const isDataDestructionRequired = formData.get('dataDestructionRequired') === 'on';
      const retentionMonthsRaw = formData.get('retentionPeriodMonths') as string;

      // Validate form data against Zod schema before submitting to the API.
      // This catches the dataDestructionRequired → retentionPeriodMonths conditional
      // and the retentionPeriodMonths range (1–120) client-side, not just via HTML `required`.
      // Build validated allocations — skip rows with no service type chosen.
      // unlimited = true  → sessionLimit: null
      // unlimited = false → sessionLimit: the entered number (fallback 0)
      const validAllocations = allocations
        .filter((r) => r.serviceCodeId !== '')
        .map((r) => ({
          serviceCodeId: r.serviceCodeId,
          billingType: r.billingType,
          modality:
            r.modalFaceToFace && r.modalOnline
              ? ('both' as const)
              : r.modalFaceToFace
                ? ('face_to_face' as const)
                : ('online' as const),
          faceToFacePrice:
            r.modalFaceToFace && r.faceToFacePrice !== '' ? Number(r.faceToFacePrice) : null,
          onlinePrice: r.modalOnline && r.onlinePrice !== '' ? Number(r.onlinePrice) : null,
          sessionLimit: r.unlimited ? null : Number(r.sessionLimit) || 0,
        }));

      const noCoverageSelected =
        !planCoverage.employees && !planCoverage.dependents && !planCoverage.separatedEmployees;
      if (noCoverageSelected) {
        addToast({
          type: 'error',
          title: 'Plan Coverage Required',
          message:
            'Select at least one coverage option (Employees, Dependents, or Separated Employees).',
        });
        setIsSubmitting(false);
        return;
      }

      const parseResult = createContractSchema.safeParse({
        contractNumber: formData.get('contractNumber'),
        startDate: formData.get('startDate'),
        endDate: formData.get('endDate'),
        programType: formData.get('programType') || undefined,
        currency: formData.get('currency') || 'PHP',
        rate: formData.get('rate') || undefined,
        rateType: formData.get('rateType') || undefined,
        dataDestructionRequired: isDataDestructionRequired,
        retentionPeriodMonths: retentionMonthsRaw || undefined,
        premiumAccess: formData.get('premiumAccess') === 'on',
        contractedHeadcount: formData.get('contractedHeadcount') || 0,
        billingFrequency: formData.get('billingFrequency') || undefined,
        billingTiming: formData.get('billingTiming') || undefined,
        postEmploymentSessionsAllowed: formData.get('postEmploymentSessionsAllowed') || undefined,
        casesCompletionWindowMonths: formData.get('casesCompletionWindowMonths') || undefined,
        isExtension: formData.get('isExtension') === 'on',
        serviceTypeAllocations: validAllocations.length > 0 ? validAllocations : undefined,
      });

      if (!parseResult.success) {
        const firstError = parseResult.error.errors[0];
        addToast({
          type: 'error',
          title: 'Validation Error',
          message: firstError?.message ?? 'Validation error',
        });
        setIsSubmitting(false);
        return;
      }

      // Build description: for tiered rate, append tier data as JSON so it isn't silently lost.
      let descriptionValue = (formData.get('description') as string) || '';
      if (rateType === 'tiered') {
        // TODO [PV-backlog]: Store tiered rates in a dedicated `rate_tiers` JSONB column.
        // For now, append JSON to description so data isn't silently lost.
        const tiersPayload = { tierBasis, headcountRateMode, tiers };
        const tiersJson = JSON.stringify(tiersPayload);
        descriptionValue = descriptionValue
          ? `${descriptionValue}\n\n---TIERED_RATES_JSON---\n${tiersJson}`
          : `---TIERED_RATES_JSON---\n${tiersJson}`;
      }

      const response = await accountsService.createContract(accountId, {
        contractNumber: formData.get('contractNumber') as string,
        programType: formData.get('programType') as string,
        startDate: formData.get('startDate') as string,
        endDate: formData.get('endDate') as string,
        sessionLimit: 0,
        description: descriptionValue || null,
        clientType: null,
        currency: (formData.get('currency') as string) || 'PHP',
        rate: formData.get('rate') ? Number(formData.get('rate')) : null,
        rateType: (formData.get('rateType') as string) || null,
        dependentsIncluded: planCoverage.dependents,
        postEmploymentDays: planCoverage.separatedEmployees ? 30 : 0,
        dataDestructionRequired: isDataDestructionRequired,
        retentionPeriodMonths:
          isDataDestructionRequired && retentionMonthsRaw ? Number(retentionMonthsRaw) : null,
        premiumAccess: formData.get('premiumAccess') === 'on',
        contractedHeadcount: Number(formData.get('contractedHeadcount')) || 0,
        mobilizationFee: mobFeeEnabled && mobFeeAmount ? Number(mobFeeAmount) : null,
        mobilizationFeeNotes: mobFeeEnabled && mobFeeNotes ? mobFeeNotes : null,
        serviceTypeAllocations: validAllocations.length > 0 ? validAllocations : null,
        billingFrequency: (formData.get('billingFrequency') as string) || null,
        billingTiming: (formData.get('billingTiming') as string) || null,
        postEmploymentSessionsAllowed: formData.get('postEmploymentSessionsAllowed')
          ? Number(formData.get('postEmploymentSessionsAllowed'))
          : null,
        casesCompletionWindowMonths: formData.get('casesCompletionWindowMonths')
          ? Number(formData.get('casesCompletionWindowMonths'))
          : null,
        isExtension: formData.get('isExtension') === 'on',
      });
      setContracts((prev) => [...prev, response.data.data]);
      setShowNewContract(false);
      setDataDestructionChecked(false);
      setMobFeeEnabled(false);
      setMobFeeAmount('');
      setMobFeeNotes('');
      setAllocations([]);
      setRateType('pepm');
      setTierBasis('headcount');
      setHeadcountRateMode('pepm');
      setTiers([
        { id: `t-${Date.now()}`, rangeFrom: '', rangeTo: '', pepmRate: '', fixedRate: '' },
      ]);
      setPlanCoverage({ employees: false, dependents: false, separatedEmployees: false });
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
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

  /** Strip the ---TIERED_RATES_JSON--- block from description for display purposes */
  const getDisplayDescription = (desc: string | null): string | null => {
    if (!desc) return null;
    const tierMarker = '---TIERED_RATES_JSON---\n';
    const idx = desc.indexOf(tierMarker);
    if (idx === -1) return desc;
    const visible = desc.slice(0, idx).replace(/\n\n$/, '').trim();
    return visible || null;
  };

  const formatBillingFrequency = (val: string | null) => {
    if (!val) return null;
    const map: Record<string, string> = {
      monthly: 'Monthly',
      quarterly: 'Quarterly',
      semi_annual: 'Semi-Annual',
      annual: 'Annual',
      one_time: 'One-Time',
    };
    return map[val] ?? val;
  };

  const formatBillingTiming = (val: string | null) => {
    if (!val) return null;
    return val === 'advance' ? 'In Advance' : val === 'arrears' ? 'In Arrears' : val;
  };

  const formatRateType = (val: string | null) => {
    if (!val) return null;
    if (val === 'pepm') return 'PEPM';
    if (val === 'monthly_fee') return 'Monthly Flat';
    if (val.startsWith('tiered_headcount')) return 'Tiered (Headcount)';
    if (val.startsWith('tiered_utilization')) return 'Tiered (Utilization)';
    return val;
  };

  const getServiceCodeName = (serviceCodeId: string): string => {
    const sc = serviceCodes.find((s) => s.id === serviceCodeId);
    return sc ? sc.name : serviceCodeId.slice(0, 8) + '…';
  };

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
                <NativeSelectField label="Plan Type" name="programType" required>
                  <option value="">Select plan</option>
                  <option value="standard">Standard</option>
                  <option value="enhanced">Enhanced</option>
                  <option value="premium">Premium</option>
                </NativeSelectField>
                <Input label="Start Date" name="startDate" type="date" required />
                <Input label="End Date" name="endDate" type="date" required />
                <Input
                  label="Initial Headcount"
                  name="contractedHeadcount"
                  type="number"
                  min="0"
                  placeholder="e.g., 500"
                  required
                />
                <Input label="Currency" name="currency" placeholder="PHP" defaultValue="PHP" />
                {/* ── Rate Section ── */}
                <div className="md:col-span-2">
                  <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50/40 p-4">
                    <p className="mb-3 text-sm font-semibold text-secondary-900">Rate</p>

                    {/* Rate type pill selector */}
                    <div className="mb-4 grid grid-cols-3 gap-2">
                      {(
                        [
                          {
                            value: 'pepm' as const,
                            label: 'Per Employee / Month',
                            sublabel: 'PEPM · Industry standard',
                          },
                          {
                            value: 'flat' as const,
                            label: 'Monthly Flat Fee',
                            sublabel: 'Fixed fee regardless of usage',
                          },
                          {
                            value: 'tiered' as const,
                            label: 'Tiered',
                            sublabel: 'Scales with utilization or headcount',
                          },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setRateType(opt.value)}
                          className={cn(
                            'rounded-xl border-2 px-4 py-3 text-left transition-all duration-200',
                            rateType === opt.value
                              ? 'border-primary-500 bg-white shadow-sm ring-4 ring-primary-500/10'
                              : 'border-secondary-200 bg-white hover:border-secondary-300',
                          )}
                        >
                          <p
                            className={cn(
                              'text-sm font-semibold',
                              rateType === opt.value ? 'text-primary-700' : 'text-secondary-800',
                            )}
                          >
                            {opt.label}
                          </p>
                          <p className="mt-0.5 text-xs text-secondary-400">{opt.sublabel}</p>
                          {opt.value === 'pepm' && (
                            <span className="mt-2 inline-block rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-600">
                              Recommended
                            </span>
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Tiered basis sub-selector */}
                    {rateType === 'tiered' && (
                      <div className="mb-4 flex items-center gap-2">
                        <p className="text-xs font-medium text-secondary-600">Tier basis:</p>
                        <div className="flex h-9 rounded-xl border-2 border-secondary-200 bg-secondary-100/60 p-0.5">
                          {(
                            [
                              { value: 'headcount' as const, label: 'By Headcount' },
                              { value: 'utilization' as const, label: 'By Utilization' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setTierBasis(opt.value)}
                              className={cn(
                                'rounded-[9px] px-4 text-xs font-semibold transition-all duration-200',
                                tierBasis === opt.value
                                  ? 'bg-white text-secondary-900 shadow-sm'
                                  : 'text-secondary-500 hover:text-secondary-700',
                              )}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ── PEPM / Flat: single amount input ── */}
                    {rateType !== 'tiered' && (
                      <div className="flex items-start gap-4">
                        <div className="w-56 shrink-0">
                          <Input
                            label={
                              rateType === 'pepm' ? 'Rate per Employee / Month' : 'Monthly Amount'
                            }
                            name="rate"
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder={rateType === 'pepm' ? '150.00' : '10000.00'}
                          />
                        </div>
                        <div className="mt-[22px] flex-1 rounded-xl border border-primary-100 bg-primary-50/50 px-4 py-3">
                          <p className="text-xs font-semibold text-primary-700">
                            {rateType === 'pepm'
                              ? 'Per Employee Per Month (PEPM)'
                              : 'Monthly Flat Fee'}
                          </p>
                          <p className="mt-1 text-xs text-secondary-500">
                            {rateType === 'pepm'
                              ? 'Rate × contracted headcount, billed monthly. EAP industry standard — predictable revenue for PowerVision, predictable cost for the client.'
                              : 'Fixed monthly fee regardless of headcount or sessions used. Best for clients who prefer simple, budget-stable contracts.'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* ── Tiered: tier table builder ── */}
                    {rateType === 'tiered' && (
                      <div>
                        {/* Rate mode toggle — headcount only */}
                        {tierBasis === 'headcount' && (
                          <div className="mb-3 flex items-center gap-2">
                            <p className="text-xs font-medium text-secondary-600">Rate mode:</p>
                            <div className="flex h-9 rounded-xl border-2 border-secondary-200 bg-secondary-100/60 p-0.5">
                              {(
                                [
                                  { value: 'pepm' as const, label: 'PEPM' },
                                  { value: 'fixed' as const, label: 'Fixed Rate / mo' },
                                ] as const
                              ).map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => setHeadcountRateMode(opt.value)}
                                  className={cn(
                                    'rounded-[9px] px-4 text-xs font-semibold transition-all duration-200',
                                    headcountRateMode === opt.value
                                      ? 'bg-white text-secondary-900 shadow-sm'
                                      : 'text-secondary-500 hover:text-secondary-700',
                                  )}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Formula description */}
                        <div className="mb-3 rounded-xl border border-primary-100 bg-primary-50/50 px-4 py-3">
                          <p className="text-xs font-semibold text-primary-700">
                            {tierBasis === 'headcount'
                              ? headcountRateMode === 'pepm'
                                ? 'Tiered by Headcount — PEPM, volume discount'
                                : 'Tiered by Headcount — Fixed Rate/mo, volume discount'
                              : 'Tiered by Utilization Rate — higher adoption = higher rate'}
                          </p>
                          <p className="mt-1 text-xs text-secondary-500">
                            {tierBasis === 'headcount' &&
                              headcountRateMode === 'pepm' &&
                              'PEPM rate decreases as contracted headcount grows. Larger accounts pay less per employee. e.g. 1,000–1,999 pax → ₱20/pax/mo · 2,000–2,999 pax → ₱18/pax/mo.'}
                            {tierBasis === 'headcount' &&
                              headcountRateMode === 'fixed' &&
                              'Fixed monthly fee decreases as contracted headcount grows. Larger accounts pay a lower flat rate. e.g. 1,000–1,999 pax → ₱20,000/mo flat · 2,000–2,999 pax → ₱18,000/mo flat.'}
                            {tierBasis === 'utilization' &&
                              'PEPM rate increases as actual utilization rises — lower usage costs less, higher adoption costs more. e.g. <1% → ₱16/pax/mo · 1.1–2% → ₱18/pax/mo · 2.1–3% → ₱20/pax/mo.'}
                          </p>
                        </div>

                        {/* Tier table */}
                        <div className="overflow-hidden rounded-xl border-2 border-secondary-100">
                          {/* Column headers */}
                          <div className="grid grid-cols-[140px_140px_1fr_36px] items-center gap-3 border-b-2 border-secondary-100 bg-secondary-50 px-4 py-2">
                            <p className="text-xs font-semibold uppercase tracking-wide text-secondary-500">
                              {tierBasis === 'utilization' ? 'Utilization From' : 'Headcount From'}
                            </p>
                            <p className="text-xs font-semibold uppercase tracking-wide text-secondary-500">
                              {tierBasis === 'utilization' ? 'To (%)' : 'To (pax)'}
                            </p>
                            <p className="text-xs font-semibold uppercase tracking-wide text-secondary-500">
                              {tierBasis === 'utilization'
                                ? 'PEPM Rate (₱/pax/mo)'
                                : headcountRateMode === 'pepm'
                                  ? 'PEPM Rate (₱/pax/mo)'
                                  : 'Fixed Rate / Month (₱)'}
                            </p>
                            <span />
                          </div>

                          {/* Tier rows */}
                          <div className="divide-y divide-secondary-100 bg-white">
                            {tiers.map((tier, idx) => (
                              <div
                                key={tier.id}
                                className="grid grid-cols-[140px_140px_1fr_36px] items-center gap-3 px-4 py-2.5"
                              >
                                {/* Range From */}
                                <div className="relative">
                                  <input
                                    type="number"
                                    min={0}
                                    step={tierBasis === 'utilization' ? '0.1' : '1'}
                                    value={tier.rangeFrom}
                                    onChange={(e) =>
                                      updateTierField(tier.id, 'rangeFrom', e.target.value)
                                    }
                                    placeholder={tierBasis === 'utilization' ? '0' : '1000'}
                                    aria-label="Range from"
                                    className="h-9 w-full rounded-xl border-2 border-secondary-200 bg-white px-3 pr-8 text-sm text-secondary-900 placeholder:text-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/10"
                                  />
                                  {tierBasis === 'utilization' && (
                                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-secondary-400">
                                      %
                                    </span>
                                  )}
                                </div>

                                {/* Range To */}
                                <div className="relative">
                                  <input
                                    type="number"
                                    min={0}
                                    step={tierBasis === 'utilization' ? '0.1' : '1'}
                                    value={tier.rangeTo}
                                    onChange={(e) =>
                                      updateTierField(tier.id, 'rangeTo', e.target.value)
                                    }
                                    placeholder={
                                      idx === tiers.length - 1
                                        ? 'and above'
                                        : tierBasis === 'utilization'
                                          ? '1.0'
                                          : '1999'
                                    }
                                    aria-label="Range to"
                                    className="h-9 w-full rounded-xl border-2 border-secondary-200 bg-white px-3 pr-8 text-sm text-secondary-900 placeholder:text-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/10"
                                  />
                                  {tierBasis === 'utilization' && tier.rangeTo !== '' && (
                                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-secondary-400">
                                      %
                                    </span>
                                  )}
                                </div>

                                {/* Single rate column — PEPM for utilization; PEPM or Fixed based on mode for headcount */}
                                <div className="flex h-9 overflow-hidden rounded-xl border-2 border-secondary-200 focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/10">
                                  <div className="flex shrink-0 items-center border-r-2 border-secondary-200 bg-secondary-50 px-2.5 text-xs font-medium text-secondary-500">
                                    ₱
                                  </div>
                                  <input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={
                                      tierBasis === 'headcount' && headcountRateMode === 'fixed'
                                        ? tier.fixedRate
                                        : tier.pepmRate
                                    }
                                    onChange={(e) =>
                                      updateTierField(
                                        tier.id,
                                        tierBasis === 'headcount' && headcountRateMode === 'fixed'
                                          ? 'fixedRate'
                                          : 'pepmRate',
                                        e.target.value,
                                      )
                                    }
                                    placeholder={
                                      tierBasis === 'headcount' && headcountRateMode === 'fixed'
                                        ? '18000.00'
                                        : '18.00'
                                    }
                                    aria-label={
                                      tierBasis === 'headcount' && headcountRateMode === 'fixed'
                                        ? 'Fixed rate per month'
                                        : 'PEPM rate'
                                    }
                                    className="h-full w-full bg-white px-2 text-sm text-secondary-900 placeholder:text-secondary-300 focus:outline-none"
                                  />
                                </div>

                                {/* Remove */}
                                <button
                                  type="button"
                                  onClick={() => removeTierRow(tier.id)}
                                  disabled={tiers.length === 1}
                                  aria-label="Remove tier"
                                  className="hover:border-danger-300 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-secondary-200 text-secondary-400 transition-all duration-200 hover:bg-danger-50 hover:text-danger-600 disabled:cursor-not-allowed disabled:opacity-30"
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
                            ))}
                          </div>

                          {/* Add tier */}
                          <div className="border-t-2 border-secondary-100 bg-secondary-50/60 px-4 py-2.5">
                            <button
                              type="button"
                              onClick={addTierRow}
                              className="flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-700"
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
                                  d="M12 4v16m8-8H4"
                                />
                              </svg>
                              Add Tier
                            </button>
                          </div>
                        </div>

                        {/* Serialize tiers to hidden JSON input */}
                        <input type="hidden" name="rateTiers" value={JSON.stringify(tiers)} />
                        <input type="hidden" name="rate" value="" />
                      </div>
                    )}

                    {/* Hidden input carries the resolved rateType value to the form */}
                    <input
                      type="hidden"
                      name="rateType"
                      value={
                        rateType === 'tiered'
                          ? `tiered_${tierBasis}`
                          : rateType === 'flat'
                            ? 'monthly_fee'
                            : 'pepm'
                      }
                    />
                  </div>
                </div>
                {/* ── Plan Coverage ── */}
                <div className="md:col-span-2">
                  <div
                    className={cn(
                      'rounded-xl border-2 p-4 transition-colors duration-200',
                      !planCoverage.employees &&
                        !planCoverage.dependents &&
                        !planCoverage.separatedEmployees
                        ? 'border-secondary-200 bg-secondary-50/40'
                        : 'border-primary-200 bg-primary-50/30',
                    )}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-secondary-900">Plan Coverage</p>
                        <p className="text-xs text-secondary-500">
                          Identifies who is covered under this EAP contract — select at least one
                        </p>
                      </div>
                      {!planCoverage.employees &&
                        !planCoverage.dependents &&
                        !planCoverage.separatedEmployees && (
                          <span className="rounded-full bg-danger-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-danger-600">
                            Required
                          </span>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {(
                        [
                          {
                            key: 'employees' as const,
                            label: 'Employees',
                            description: 'Active employees enrolled in the plan',
                          },
                          {
                            key: 'dependents' as const,
                            label: 'Dependents',
                            description: 'Immediate family members of employees',
                          },
                          {
                            key: 'separatedEmployees' as const,
                            label: 'Separated Employees',
                            description: 'Resigned or separated staff within coverage period',
                          },
                        ] as const
                      ).map(({ key, label, description }) => {
                        const checked = planCoverage[key];
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() =>
                              setPlanCoverage((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            aria-pressed={checked}
                            className={cn(
                              'flex items-start gap-3 rounded-xl border-2 px-4 py-3 text-left transition-all duration-200',
                              checked
                                ? 'border-primary-500 bg-white shadow-sm ring-4 ring-primary-500/10'
                                : 'border-secondary-200 bg-white hover:border-secondary-300',
                            )}
                          >
                            {/* Custom checkbox */}
                            <div
                              className={cn(
                                'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 transition-all duration-200',
                                checked
                                  ? 'border-primary-500 bg-primary-500'
                                  : 'border-secondary-300 bg-white',
                              )}
                            >
                              {checked && (
                                <svg
                                  className="h-2.5 w-2.5 text-white"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={3}
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                              )}
                            </div>
                            <div>
                              <p
                                className={cn(
                                  'text-sm font-semibold',
                                  checked ? 'text-primary-700' : 'text-secondary-800',
                                )}
                              >
                                {label}
                              </p>
                              <p className="mt-0.5 text-xs text-secondary-400">{description}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Serialize to hidden input */}
                    <input
                      type="hidden"
                      name="planCoverage"
                      value={JSON.stringify(
                        Object.entries(planCoverage)
                          .filter(([, v]) => v)
                          .map(([k]) => k),
                      )}
                    />
                  </div>
                </div>

                {/* ── Service Type Allocations ── */}
                <div className="md:col-span-2">
                  <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50/40">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b-2 border-secondary-100 px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-secondary-900">Service Types</p>
                        <p className="text-xs text-secondary-500">
                          Set the allowed number of sessions per service type
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addAllocationRow}
                        disabled={
                          serviceCodes.length === 0 || allocations.length >= serviceCodes.length
                        }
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
                        Add Service Type
                      </Button>
                    </div>

                    {/* Rows */}
                    {allocations.length === 0 ? (
                      <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
                        <svg
                          className="h-8 w-8 text-secondary-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                          />
                        </svg>
                        <p className="text-sm text-secondary-400">
                          No service types added yet.{' '}
                          <button
                            type="button"
                            onClick={addAllocationRow}
                            className="font-medium text-primary-600 hover:underline"
                          >
                            Add one
                          </button>
                          .
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <div className="min-w-[900px] divide-y divide-secondary-100">
                          {/* Column headers — desktop only */}
                          <div className="hidden items-center gap-3 px-4 py-2 lg:grid lg:grid-cols-[minmax(180px,1fr)_260px_130px_160px_120px_40px]">
                            <p className="text-xs font-medium uppercase tracking-wider text-bronze">
                              Service Type
                            </p>
                            <p className="text-xs font-medium uppercase tracking-wider text-bronze">
                              Modality &amp; Price / Session
                            </p>
                            <p className="text-xs font-medium uppercase tracking-wider text-bronze">
                              Billing
                            </p>
                            <p className="text-xs font-medium uppercase tracking-wider text-bronze">
                              Sessions
                            </p>
                            <span />
                            <span />
                          </div>

                          {allocations.map((row) => {
                            const rowInputId = `${baseId}-sessions-${row.rowId}`;
                            const unlimitedId = `${baseId}-unlimited-${row.rowId}`;
                            const isPPU = row.billingType === 'ppu';
                            const sessionLabel = isPPU ? 'cap' : 'included';

                            return (
                              <div
                                key={row.rowId}
                                className="flex flex-col gap-3 px-4 py-4 lg:grid lg:grid-cols-[minmax(180px,1fr)_260px_130px_160px_120px_40px] lg:items-center lg:py-3"
                              >
                                {/* 1 — Service type dropdown — full width on all sizes */}
                                <select
                                  value={row.serviceCodeId}
                                  onChange={(e) =>
                                    updateAllocationField(
                                      row.rowId,
                                      'serviceCodeId',
                                      e.target.value,
                                    )
                                  }
                                  className={cn(
                                    'h-10 w-full rounded-xl border-2 bg-white px-3 text-sm text-secondary-900 transition-all duration-200',
                                    'focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/10',
                                    !row.serviceCodeId
                                      ? 'border-secondary-200 text-secondary-400'
                                      : 'border-secondary-200',
                                  )}
                                  aria-label="Service type"
                                >
                                  <option value="">Select service type…</option>
                                  {serviceCodes.map((sc) => (
                                    <option
                                      key={sc.id}
                                      value={sc.id}
                                      disabled={
                                        selectedServiceCodeIds.has(sc.id) &&
                                        sc.id !== row.serviceCodeId
                                      }
                                    >
                                      {sc.name}
                                      {sc.category ? ` — ${sc.category}` : ''}
                                    </option>
                                  ))}
                                </select>

                                {/* 2 — Modality + Price pairs */}
                                <div className="flex flex-col gap-1.5">
                                  {[
                                    {
                                      mode: 'face_to_face' as const,
                                      label: 'F2F',
                                      active: row.modalFaceToFace,
                                      priceField: 'faceToFacePrice' as const,
                                      priceValue: row.faceToFacePrice,
                                    },
                                    {
                                      mode: 'online' as const,
                                      label: 'Online',
                                      active: row.modalOnline,
                                      priceField: 'onlinePrice' as const,
                                      priceValue: row.onlinePrice,
                                    },
                                  ].map(({ mode, label, active, priceField, priceValue }) => (
                                    <div key={mode} className="flex h-9 items-center gap-2">
                                      {/* Toggle */}
                                      <button
                                        type="button"
                                        onClick={() => toggleModality(row.rowId, mode)}
                                        aria-pressed={active}
                                        className={cn(
                                          'h-9 w-16 shrink-0 rounded-xl border-2 text-xs font-semibold transition-all duration-200',
                                          active
                                            ? 'border-moonstone bg-moonstone/90 text-ivory shadow-sm'
                                            : 'border-secondary-200 bg-secondary-50 text-secondary-400 hover:text-secondary-600',
                                        )}
                                      >
                                        {label}
                                      </button>
                                      {/* Price — disabled when modality off */}
                                      <div
                                        className={cn(
                                          'flex h-9 flex-1 overflow-hidden rounded-xl border-2 transition-all duration-200',
                                          active ? 'border-secondary-200' : 'border-secondary-100',
                                        )}
                                      >
                                        <div
                                          className={cn(
                                            'flex shrink-0 items-center border-r-2 px-2 text-xs font-medium transition-colors duration-200',
                                            active
                                              ? 'border-secondary-200 bg-secondary-50 text-secondary-600'
                                              : 'border-secondary-100 bg-secondary-50/50 text-secondary-300',
                                          )}
                                        >
                                          PHP
                                        </div>
                                        <input
                                          type="number"
                                          min={0}
                                          step="0.01"
                                          disabled={!active}
                                          value={priceValue}
                                          onChange={(e) =>
                                            updateAllocationField(
                                              row.rowId,
                                              priceField,
                                              e.target.value,
                                            )
                                          }
                                          placeholder="0.00"
                                          aria-label={`${label} price per session`}
                                          className={cn(
                                            'h-full w-full bg-white px-2 text-sm transition-colors duration-200 focus:outline-none',
                                            active
                                              ? 'text-secondary-900 placeholder:text-secondary-300'
                                              : 'cursor-not-allowed bg-secondary-50/50 text-secondary-300 placeholder:text-secondary-200',
                                          )}
                                        />
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                {/*
                                3-6 — Billing · Sessions · Unlimited · Remove
                                On mobile  → flex row (all 4 together, wrapping allowed)
                                On desktop → lg:contents makes them transparent grid children
                              */}
                                <div className="flex flex-wrap items-center gap-2 lg:contents">
                                  {/* 3 — Billing type pill */}
                                  <div className="flex h-10 w-28 shrink-0 rounded-xl border-2 border-secondary-200 bg-secondary-50 p-0.5 lg:w-auto">
                                    {(['plan', 'ppu'] as const).map((type) => (
                                      <button
                                        key={type}
                                        type="button"
                                        onClick={() =>
                                          updateAllocationField(row.rowId, 'billingType', type)
                                        }
                                        className={cn(
                                          'flex-1 rounded-[9px] text-xs font-semibold transition-all duration-200',
                                          row.billingType === type
                                            ? type === 'ppu'
                                              ? 'bg-bronze text-ivory shadow-sm'
                                              : 'bg-primary-600 text-ivory shadow-sm'
                                            : 'text-secondary-500 hover:text-secondary-700',
                                        )}
                                        aria-pressed={row.billingType === type}
                                      >
                                        {type === 'plan' ? 'Plan' : 'PPU'}
                                      </button>
                                    ))}
                                  </div>

                                  {/* 4 — Sessions input or ∞ pill */}
                                  <div className="min-w-[120px] flex-1 lg:flex-none">
                                    {row.unlimited ? (
                                      <div className="flex h-10 items-center justify-center gap-1.5 rounded-xl border-2 border-primary-200 bg-primary-50 px-3">
                                        <span className="text-base font-semibold leading-none text-primary-600">
                                          ∞
                                        </span>
                                        <span className="text-xs font-medium text-primary-600">
                                          Unlimited
                                        </span>
                                      </div>
                                    ) : (
                                      <div className="relative">
                                        <input
                                          id={rowInputId}
                                          type="number"
                                          min={0}
                                          value={row.sessionLimit}
                                          onChange={(e) =>
                                            updateAllocationField(
                                              row.rowId,
                                              'sessionLimit',
                                              e.target.value,
                                            )
                                          }
                                          placeholder="e.g. 6"
                                          aria-label={isPPU ? 'Session cap' : 'Included sessions'}
                                          className={cn(
                                            'h-10 w-full rounded-xl border-2 bg-white px-3 text-sm text-secondary-900',
                                            'transition-all duration-200 placeholder:text-secondary-400',
                                            'focus:outline-none focus:ring-4',
                                            isPPU
                                              ? 'border-bronze/40 pr-12 focus:border-bronze focus:ring-bronze/10'
                                              : 'border-secondary-200 pr-[72px] focus:border-primary-500 focus:ring-primary-500/10',
                                          )}
                                        />
                                        <span
                                          className={cn(
                                            'pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs',
                                            isPPU ? 'text-bronze/70' : 'text-secondary-400',
                                          )}
                                        >
                                          {sessionLabel}
                                        </span>
                                      </div>
                                    )}
                                  </div>

                                  {/* 5 — Unlimited toggle */}
                                  <label
                                    htmlFor={unlimitedId}
                                    className="flex shrink-0 cursor-pointer select-none items-center gap-2"
                                  >
                                    <div className="relative">
                                      <input
                                        id={unlimitedId}
                                        type="checkbox"
                                        checked={row.unlimited}
                                        onChange={() => toggleUnlimited(row.rowId)}
                                        className="sr-only"
                                      />
                                      <div
                                        className={cn(
                                          'h-5 w-9 rounded-full border-2 transition-all duration-200',
                                          row.unlimited
                                            ? 'border-primary-500 bg-primary-500'
                                            : 'border-secondary-300 bg-white',
                                        )}
                                      />
                                      <div
                                        className={cn(
                                          'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all duration-200',
                                          row.unlimited ? 'left-[18px]' : 'left-0.5',
                                        )}
                                      />
                                    </div>
                                    <span
                                      className={cn(
                                        'text-xs font-medium transition-colors duration-200',
                                        row.unlimited ? 'text-primary-600' : 'text-secondary-500',
                                      )}
                                    >
                                      Unlimited
                                    </span>
                                  </label>

                                  {/* 6 — Remove — pushed to end on mobile */}
                                  <button
                                    type="button"
                                    onClick={() => removeAllocationRow(row.rowId)}
                                    aria-label="Remove service type"
                                    className="hover:border-danger-300 ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-secondary-200 text-secondary-400 transition-all duration-200 hover:bg-danger-50 hover:text-danger-600 lg:ml-0"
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
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* ── Mobilization Fee ── */}
                <div className="md:col-span-2">
                  <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50/40">
                    {/* Header row — always visible */}
                    <div className="flex items-center justify-between px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-secondary-900">Mobilization Fee</p>
                        <p className="text-xs text-secondary-500">
                          Optional one-time fee charged at the start of this contract
                        </p>
                      </div>
                      {/* Toggle */}
                      <label
                        htmlFor="mobFeeToggle"
                        className="flex cursor-pointer select-none items-center gap-2"
                      >
                        <span
                          className={cn(
                            'text-xs font-medium transition-colors duration-200',
                            mobFeeEnabled ? 'text-primary-600' : 'text-secondary-400',
                          )}
                        >
                          {mobFeeEnabled ? 'Enabled' : 'Not applicable'}
                        </span>
                        <div className="relative">
                          <input
                            id="mobFeeToggle"
                            type="checkbox"
                            checked={mobFeeEnabled}
                            onChange={(e) => {
                              setMobFeeEnabled(e.target.checked);
                              if (!e.target.checked) {
                                setMobFeeAmount('');
                                setMobFeeNotes('');
                              }
                            }}
                            className="sr-only"
                          />
                          <div
                            className={cn(
                              'h-6 w-11 rounded-full border-2 transition-all duration-200',
                              mobFeeEnabled
                                ? 'border-primary-500 bg-primary-500'
                                : 'border-secondary-300 bg-white',
                            )}
                          />
                          <div
                            className={cn(
                              'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all duration-200',
                              mobFeeEnabled ? 'left-[22px]' : 'left-0.5',
                            )}
                          />
                        </div>
                      </label>
                    </div>

                    {/* Expanded fields — only when enabled */}
                    {mobFeeEnabled && (
                      <div className="border-t-2 border-secondary-100 px-4 py-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {/* Amount */}
                          <div>
                            <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                              Amount <span className="text-danger-500">*</span>
                            </label>
                            <div className="flex h-12 overflow-hidden rounded-xl border-2 border-secondary-200 bg-white transition-all duration-200 focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/10">
                              <div className="flex shrink-0 items-center border-r-2 border-secondary-200 bg-secondary-50 px-3 text-sm font-medium text-secondary-600">
                                PHP
                              </div>
                              <input
                                type="number"
                                min={0}
                                step="0.01"
                                required={mobFeeEnabled}
                                value={mobFeeAmount}
                                onChange={(e) => setMobFeeAmount(e.target.value)}
                                placeholder="0.00"
                                className="h-full w-full bg-transparent px-3 text-sm text-secondary-900 placeholder:text-secondary-400 focus:outline-none"
                              />
                            </div>
                            <p className="mt-1.5 text-xs text-secondary-500">
                              One-time fee, billed separately from the contract rate
                            </p>
                          </div>

                          {/* Notes */}
                          <div>
                            <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                              Notes{' '}
                              <span className="ml-1 font-normal text-secondary-400">
                                (optional)
                              </span>
                            </label>
                            <textarea
                              rows={3}
                              value={mobFeeNotes}
                              onChange={(e) => setMobFeeNotes(e.target.value)}
                              placeholder="e.g. Covers onboarding, system setup, initial training..."
                              className="w-full rounded-xl border-2 border-secondary-200 bg-white px-4 py-3 text-sm text-secondary-900 transition-all duration-200 placeholder:text-secondary-400 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/10"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* ── Description ── */}
                <div className="md:col-span-2">
                  <Textarea
                    label="Description"
                    name="description"
                    rows={3}
                    placeholder="Contract description..."
                  />
                </div>

                {/* ── Billing & Scheduling ── */}
                <div className="md:col-span-2">
                  <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50/40 p-4">
                    <p className="mb-3 text-sm font-semibold text-secondary-900">
                      Billing &amp; Scheduling
                    </p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <NativeSelectField label="Billing Frequency" name="billingFrequency">
                        <option value="">Select frequency</option>
                        <option value="monthly">Monthly</option>
                        <option value="quarterly">Quarterly</option>
                        <option value="semi_annual">Semi-Annual</option>
                        <option value="annual">Annual</option>
                        <option value="one_time">One-Time</option>
                      </NativeSelectField>
                      <NativeSelectField label="Billing Timing" name="billingTiming">
                        <option value="">Select timing</option>
                        <option value="advance">Advance (Upfront)</option>
                        <option value="arrears">Arrears (After service)</option>
                      </NativeSelectField>
                      <Input
                        label="Post-Employment Sessions Allowed"
                        name="postEmploymentSessionsAllowed"
                        type="number"
                        min="0"
                        placeholder="e.g., 6"
                        hint="Max sessions available after employee separation"
                      />
                      <Input
                        label="Cases Completion Window (months)"
                        name="casesCompletionWindowMonths"
                        type="number"
                        min="1"
                        placeholder="e.g., 3"
                        hint="Months after contract end to close open cases"
                      />
                    </div>
                  </div>
                </div>

                {/* ── Compliance & Contract Flags ── */}
                <div className="md:col-span-2">
                  <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50/40 p-4">
                    <p className="mb-3 text-sm font-semibold text-secondary-900">
                      Compliance &amp; Flags
                    </p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* Data Destruction */}
                      <div className="sm:col-span-2">
                        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-secondary-200 bg-white px-4 py-3 transition-colors hover:border-secondary-300">
                          <input
                            type="checkbox"
                            name="dataDestructionRequired"
                            id="dataDestructionRequired"
                            checked={dataDestructionChecked}
                            onChange={(e) => setDataDestructionChecked(e.target.checked)}
                            className="h-4 w-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                          />
                          <div>
                            <p className="text-sm font-medium text-secondary-800">
                              Data Destruction Required
                            </p>
                            <p className="text-xs text-secondary-400">
                              Client requires certified destruction of data after the retention
                              period
                            </p>
                          </div>
                        </label>
                      </div>
                      {dataDestructionChecked && (
                        <Input
                          label="Retention Period (months)"
                          type="number"
                          name="retentionPeriodMonths"
                          min={1}
                          max={120}
                          placeholder="e.g. 36"
                          required
                          hint="Months to retain data before destruction (1–120)"
                        />
                      )}
                      {/* Premium Access */}
                      <div className={dataDestructionChecked ? '' : 'sm:col-span-2'}>
                        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-secondary-200 bg-white px-4 py-3 transition-colors hover:border-secondary-300">
                          <input
                            type="checkbox"
                            name="premiumAccess"
                            id="premiumAccess"
                            className="h-4 w-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                          />
                          <div>
                            <p className="text-sm font-medium text-secondary-800">Premium Access</p>
                            <p className="text-xs text-secondary-400">
                              Enables Wellbeing Screening Reports for this account
                            </p>
                          </div>
                        </label>
                      </div>
                      {/* Is Extension */}
                      <div className="sm:col-span-2">
                        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-secondary-200 bg-white px-4 py-3 transition-colors hover:border-secondary-300">
                          <input
                            type="checkbox"
                            name="isExtension"
                            id="isExtension"
                            className="h-4 w-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                          />
                          <div>
                            <p className="text-sm font-medium text-secondary-800">
                              Contract Extension
                            </p>
                            <p className="text-xs text-secondary-400">
                              This contract extends an existing prior contract
                            </p>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    setShowNewContract(false);
                    setDataDestructionChecked(false);
                    setMobFeeEnabled(false);
                    setMobFeeAmount('');
                    setMobFeeNotes('');
                    setAllocations([]);
                    setRateType('pepm');
                    setTierBasis('headcount');
                    setHeadcountRateMode('pepm');
                    setTiers([
                      {
                        id: `t-${Date.now()}`,
                        rangeFrom: '',
                        rangeTo: '',
                        pepmRate: '',
                        fixedRate: '',
                      },
                    ]);
                    setPlanCoverage({
                      employees: false,
                      dependents: false,
                      separatedEmployees: false,
                    });
                  }}
                >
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
                    {/* ── Header Row ── */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-semibold text-secondary-600">
                            {contract.contractNumber}
                          </span>
                          <Badge variant={status.variant}>{status.label}</Badge>
                          {contract.isExtension && (
                            <span className="rounded-full bg-moonstone/15 px-2.5 py-0.5 text-[11px] font-semibold text-moonstone">
                              Extension
                            </span>
                          )}
                          {contract.premiumAccess && (
                            <span className="rounded-full bg-primary-100 px-2.5 py-0.5 text-[11px] font-semibold text-primary-700">
                              Premium Access
                            </span>
                          )}
                          {contract.dataDestructionRequired && (
                            <span className="rounded-full bg-warning-100 px-2.5 py-0.5 text-[11px] font-semibold text-warning-700">
                              Data Destruction{' '}
                              {contract.retentionPeriodMonths
                                ? `· ${contract.retentionPeriodMonths}mo`
                                : ''}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <h3 className="font-semibold text-secondary-900">
                            {contract.programType
                              ? contract.programType.charAt(0).toUpperCase() +
                                contract.programType.slice(1)
                              : 'N/A'}
                          </h3>
                          <span className="text-xs text-secondary-400">
                            {new Date(contract.startDate).toLocaleDateString()} –{' '}
                            {new Date(contract.endDate).toLocaleDateString()}
                          </span>
                        </div>
                        {(() => {
                          const displayDesc = getDisplayDescription(contract.description);
                          return displayDesc ? (
                            <p className="mt-1 text-sm text-secondary-500">{displayDesc}</p>
                          ) : null;
                        })()}
                      </div>
                      {/* Headcount + Sessions KPIs */}
                      <div className="flex shrink-0 flex-col items-end gap-1 text-right">
                        <div>
                          <p className="text-xl font-bold tabular-nums text-secondary-900">
                            {contract.sessionsUsed}{' '}
                            <span className="text-base font-medium text-secondary-400">
                              / {contract.sessionLimit}
                            </span>
                          </p>
                          <p className="text-xs text-secondary-400">sessions used</p>
                        </div>
                        <div className="mt-1">
                          <p className="text-base font-semibold tabular-nums text-secondary-700">
                            {contract.contractedHeadcount.toLocaleString()}
                          </p>
                          <p className="text-xs text-secondary-400">headcount</p>
                        </div>
                      </div>
                    </div>

                    {/* ── Detail Grid ── */}
                    <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-t-2 border-secondary-100 pt-4 sm:grid-cols-3 lg:grid-cols-4">
                      {/* Rate */}
                      {(contract.rate !== null || contract.rateType) && (
                        <div>
                          <p className="text-xs text-secondary-400">Rate</p>
                          <p className="text-sm font-medium text-secondary-900">
                            {contract.rate !== null
                              ? `${contract.currency} ${Number(contract.rate).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                              : '—'}
                          </p>
                          {contract.rateType && (
                            <p className="text-xs text-secondary-400">
                              {formatRateType(contract.rateType)}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Billing */}
                      {(contract.billingFrequency || contract.billingTiming) && (
                        <div>
                          <p className="text-xs text-secondary-400">Billing</p>
                          <p className="text-sm font-medium text-secondary-900">
                            {[
                              formatBillingFrequency(contract.billingFrequency),
                              formatBillingTiming(contract.billingTiming),
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                      )}

                      {/* Plan Coverage */}
                      <div>
                        <p className="text-xs text-secondary-400">Coverage</p>
                        <div className="mt-0.5 flex flex-wrap gap-1">
                          <span className="rounded-md bg-secondary-100 px-1.5 py-0.5 text-xs font-medium text-secondary-700">
                            Employees
                          </span>
                          {contract.dependentsIncluded && (
                            <span className="rounded-md bg-secondary-100 px-1.5 py-0.5 text-xs font-medium text-secondary-700">
                              Dependents
                            </span>
                          )}
                          {(contract.postEmploymentDays ?? 0) > 0 && (
                            <span className="rounded-md bg-secondary-100 px-1.5 py-0.5 text-xs font-medium text-secondary-700">
                              Separated ({contract.postEmploymentDays}d)
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Post-Employment Sessions */}
                      {contract.postEmploymentSessionsAllowed !== null &&
                        contract.postEmploymentSessionsAllowed !== undefined && (
                          <div>
                            <p className="text-xs text-secondary-400">Post-Employment Sessions</p>
                            <p className="text-sm font-medium text-secondary-900">
                              {contract.postEmploymentSessionsAllowed}
                            </p>
                          </div>
                        )}

                      {/* Cases Completion Window */}
                      {contract.casesCompletionWindowMonths !== null &&
                        contract.casesCompletionWindowMonths !== undefined && (
                          <div>
                            <p className="text-xs text-secondary-400">Cases Completion Window</p>
                            <p className="text-sm font-medium text-secondary-900">
                              {contract.casesCompletionWindowMonths} mo
                            </p>
                          </div>
                        )}

                      {/* Mobilization Fee */}
                      {contract.mobilizationFee !== null &&
                        contract.mobilizationFee !== undefined && (
                          <div>
                            <p className="text-xs text-secondary-400">Mobilization Fee</p>
                            <p className="text-sm font-medium text-secondary-900">
                              {contract.currency}{' '}
                              {Number(contract.mobilizationFee).toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </p>
                            {contract.mobilizationFeeNotes && (
                              <p className="line-clamp-1 text-xs text-secondary-400">
                                {contract.mobilizationFeeNotes}
                              </p>
                            )}
                          </div>
                        )}
                    </div>

                    {/* ── Service Type Allocations ── */}
                    {contract.serviceTypeAllocations &&
                      contract.serviceTypeAllocations.length > 0 && (
                        <div className="mt-4 overflow-hidden rounded-xl border-2 border-secondary-100">
                          <div className="border-b-2 border-secondary-100 bg-secondary-50/60 px-4 py-2">
                            <p className="text-xs font-semibold uppercase tracking-wide text-secondary-500">
                              Service Types ({contract.serviceTypeAllocations.length})
                            </p>
                          </div>
                          <div className="divide-y divide-secondary-100">
                            {contract.serviceTypeAllocations.map((alloc, idx) => {
                              const modalityLabel =
                                alloc.modality === 'both'
                                  ? 'F2F + Online'
                                  : alloc.modality === 'face_to_face'
                                    ? 'Face-to-Face'
                                    : 'Online';
                              const billingLabel = alloc.billingType === 'ppu' ? 'PPU' : 'Plan';
                              const sessionLabel =
                                alloc.sessionLimit === null
                                  ? '∞ Unlimited'
                                  : `${alloc.sessionLimit} ${alloc.billingType === 'ppu' ? 'cap' : 'included'}`;
                              const priceLabel = (() => {
                                const prices: string[] = [];
                                if (
                                  (alloc.modality === 'face_to_face' ||
                                    alloc.modality === 'both') &&
                                  alloc.faceToFacePrice !== null
                                ) {
                                  prices.push(
                                    `F2F: ${contract.currency} ${Number(alloc.faceToFacePrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                                  );
                                }
                                if (
                                  (alloc.modality === 'online' || alloc.modality === 'both') &&
                                  alloc.onlinePrice !== null
                                ) {
                                  prices.push(
                                    `Online: ${contract.currency} ${Number(alloc.onlinePrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                                  );
                                }
                                return prices.join(' · ') || null;
                              })();
                              return (
                                <div
                                  key={idx}
                                  className="flex flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2.5"
                                >
                                  <p className="min-w-[140px] text-sm font-medium text-secondary-800">
                                    {getServiceCodeName(alloc.serviceCodeId)}
                                  </p>
                                  <span className="rounded-md bg-secondary-100 px-2 py-0.5 text-xs text-secondary-600">
                                    {modalityLabel}
                                  </span>
                                  <span
                                    className={cn(
                                      'rounded-md px-2 py-0.5 text-xs font-semibold',
                                      alloc.billingType === 'ppu'
                                        ? 'bg-bronze/10 text-bronze'
                                        : 'bg-primary-100 text-primary-700',
                                    )}
                                  >
                                    {billingLabel}
                                  </span>
                                  <span className="text-xs text-secondary-600">{sessionLabel}</span>
                                  {priceLabel && (
                                    <span className="text-xs text-secondary-500">{priceLabel}</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                    {/* ── Action Row ── */}
                    <div className="mt-4 flex items-center justify-end gap-2 border-t-2 border-secondary-100 pt-4">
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
                          disabled
                        >
                          Terminate
                        </Button>
                      )}
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/accounts/${accountId}/contracts/${contract.id}`}>
                          View Contract
                        </Link>
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <Link
                          href={`/dashboard/accounts/${accountId}/contracts/${contract.id}/edit`}
                        >
                          Edit Contract
                        </Link>
                      </Button>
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
