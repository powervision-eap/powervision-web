'use client';

import { useState, useEffect, useId } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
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
// Types (mirrored from contracts list page for consistency)
// ---------------------------------------------------------------------------
interface TierRow {
  id: string;
  rangeFrom: string;
  rangeTo: string;
  pepmRate: string;
  fixedRate: string;
}

interface AllocationRow {
  rowId: string;
  serviceCodeId: string;
  modalFaceToFace: boolean;
  faceToFacePrice: number | '';
  modalOnline: boolean;
  onlinePrice: number | '';
  billingType: 'plan' | 'ppu';
  sessionLimit: number | '';
  unlimited: boolean;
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

export default function EditContractPage() {
  const params = useParams();
  const accountId = params.id as string;
  const contractId = params.contractId as string;
  const router = useRouter();
  const { addToast } = useToast();
  const baseId = useId();

  // Loading / error state
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Data
  const [account, setAccount] = useState<Account | null>(null);
  const [contract, setContract] = useState<Contract | null>(null);
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);

  // Form fields (uncontrolled for simple scalars; controlled for complex state)
  const [contractNumber, setContractNumber] = useState('');
  const [programType, setProgramType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [contractedHeadcount, setContractedHeadcount] = useState('');
  const [currency, setCurrency] = useState('PHP');
  const [description, setDescription] = useState('');
  const [dataDestructionChecked, setDataDestructionChecked] = useState(false);
  const [retentionPeriodMonths, setRetentionPeriodMonths] = useState('');
  const [premiumAccess, setPremiumAccess] = useState(false);

  // Billing & post-employment (G2 fields)
  const [billingFrequency, setBillingFrequency] = useState('');
  const [billingTiming, setBillingTiming] = useState('');
  const [postEmploymentDays, setPostEmploymentDays] = useState(0);
  const [postEmploymentSessionsAllowed, setPostEmploymentSessionsAllowed] = useState('');
  const [casesCompletionWindowMonths, setCasesCompletionWindowMonths] = useState('');
  const [isExtension, setIsExtension] = useState(false);

  // Rate
  const [rateType, setRateType] = useState<'pepm' | 'flat' | 'tiered'>('pepm');
  const [rateAmount, setRateAmount] = useState('');
  const [tierBasis, setTierBasis] = useState<'utilization' | 'headcount'>('headcount');
  const [headcountRateMode, setHeadcountRateMode] = useState<'pepm' | 'fixed'>('pepm');
  const [tiers, setTiers] = useState<TierRow[]>([
    { id: `t-${Date.now()}`, rangeFrom: '', rangeTo: '', pepmRate: '', fixedRate: '' },
  ]);

  // Plan coverage
  const [planCoverage, setPlanCoverage] = useState({
    employees: false,
    dependents: false,
    separatedEmployees: false,
  });

  // Mobilization fee
  const [mobFeeEnabled, setMobFeeEnabled] = useState(false);
  const [mobFeeAmount, setMobFeeAmount] = useState('');
  const [mobFeeNotes, setMobFeeNotes] = useState('');

  // Service type allocations
  const [allocations, setAllocations] = useState<AllocationRow[]>([]);

  // ---------------------------------------------------------------------------
  // Fetch data and pre-fill form
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [accountRes, contractRes] = await Promise.all([
          accountsService.getById(accountId),
          accountsService.getContractById(accountId, contractId),
        ]);

        if (!cancelled) {
          setAccount(accountRes.data.data);
          const found = contractRes.data.data;
          if (!found) {
            setLoadError('Contract not found.');
            return;
          }
          setContract(found);

          // Pre-fill scalar fields
          setContractNumber(found.contractNumber ?? '');
          setProgramType(found.programType ?? '');
          setStartDate(found.startDate ? found.startDate.slice(0, 10) : '');
          setEndDate(found.endDate ? found.endDate.slice(0, 10) : '');
          setContractedHeadcount(
            found.contractedHeadcount !== null ? String(found.contractedHeadcount) : '',
          );
          setCurrency(found.currency ?? 'PHP');
          setDataDestructionChecked(found.dataDestructionRequired ?? false);
          setRetentionPeriodMonths(
            found.retentionPeriodMonths !== null ? String(found.retentionPeriodMonths) : '',
          );
          setPremiumAccess(found.premiumAccess ?? false);

          // Pre-fill billing & post-employment (G2 fields)
          setBillingFrequency(found.billingFrequency ?? '');
          setBillingTiming(found.billingTiming ?? '');
          setPostEmploymentSessionsAllowed(
            found.postEmploymentSessionsAllowed !== null &&
              found.postEmploymentSessionsAllowed !== undefined
              ? String(found.postEmploymentSessionsAllowed)
              : '',
          );
          setCasesCompletionWindowMonths(
            found.casesCompletionWindowMonths !== null &&
              found.casesCompletionWindowMonths !== undefined
              ? String(found.casesCompletionWindowMonths)
              : '',
          );
          setIsExtension(found.isExtension ?? false);

          // Pre-fill mobilization fee
          if (found.mobilizationFee !== null && found.mobilizationFee > 0) {
            setMobFeeEnabled(true);
            setMobFeeAmount(String(found.mobilizationFee));
            setMobFeeNotes(found.mobilizationFeeNotes ?? '');
          }

          // Pre-fill plan coverage (reverse-map from dependentsIncluded / postEmploymentDays)
          const existingPostEmploymentDays = found.postEmploymentDays ?? 0;
          setPostEmploymentDays(existingPostEmploymentDays);
          setPlanCoverage({
            employees: true, // employees are always the base covered group
            dependents: found.dependentsIncluded ?? false,
            separatedEmployees: existingPostEmploymentDays > 0,
          });

          // Pre-fill rate type and amount
          const storedRateType = found.rateType ?? 'pepm';
          if (storedRateType.startsWith('tiered')) {
            setRateType('tiered');
            // Parse tier basis from rateType string: "tiered_headcount" or "tiered_utilization"
            const basis = storedRateType.includes('utilization') ? 'utilization' : 'headcount';
            setTierBasis(basis);
          } else if (storedRateType === 'monthly_fee') {
            setRateType('flat');
            setRateAmount(found.rate !== null ? String(found.rate) : '');
          } else {
            setRateType('pepm');
            setRateAmount(found.rate !== null ? String(found.rate) : '');
          }

          // Pre-fill tiered rates from description JSON if present.
          // NOTE [PV-backlog]: If a legacy contract's description field happens to contain
          // '---TIERED_RATES_JSON---' for any unrelated reason, the text before that marker
          // will be shown and whatever follows it will be parsed as tiers (degrading
          // gracefully via try/catch). Consider a more collision-resistant delimiter
          // (e.g. a UUID-prefixed marker) once tiered rates are moved to a dedicated DB column.
          const rawDesc = found.description ?? '';
          const tierMarker = '---TIERED_RATES_JSON---\n';
          const tierIdx = rawDesc.indexOf(tierMarker);
          if (tierIdx !== -1) {
            const jsonStr = rawDesc.slice(tierIdx + tierMarker.length);
            const visibleDesc = rawDesc.slice(0, tierIdx).replace(/\n\n$/, '');
            setDescription(visibleDesc);
            try {
              const parsed = JSON.parse(jsonStr) as {
                tierBasis: 'utilization' | 'headcount';
                headcountRateMode: 'pepm' | 'fixed';
                tiers: TierRow[];
              };
              setTierBasis(parsed.tierBasis ?? 'headcount');
              setHeadcountRateMode(parsed.headcountRateMode ?? 'pepm');
              if (Array.isArray(parsed.tiers) && parsed.tiers.length > 0) {
                setTiers(parsed.tiers);
              }
            } catch {
              // Malformed JSON — leave tiers at default
            }
          } else {
            setDescription(rawDesc);
          }

          // Pre-fill service type allocations
          if (found.serviceTypeAllocations && found.serviceTypeAllocations.length > 0) {
            setAllocations(
              found.serviceTypeAllocations.map((alloc) => ({
                rowId: crypto.randomUUID(),
                serviceCodeId: alloc.serviceCodeId,
                modalFaceToFace: alloc.modality === 'face_to_face' || alloc.modality === 'both',
                faceToFacePrice: alloc.faceToFacePrice ?? '',
                modalOnline: alloc.modality === 'online' || alloc.modality === 'both',
                onlinePrice: alloc.onlinePrice ?? '',
                billingType: alloc.billingType,
                sessionLimit: alloc.sessionLimit ?? '',
                unlimited: alloc.sessionLimit === null,
              })),
            );
          }
        }

        // Fetch service codes separately — failure is non-fatal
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
          // Service codes unavailable — allocation builder shows empty dropdown
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(getErrorMessage(err));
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
  }, [accountId, contractId]);

  // ---------------------------------------------------------------------------
  // Allocation row helpers
  // ---------------------------------------------------------------------------
  const addAllocationRow = () => {
    setAllocations((prev) => [
      ...prev,
      {
        rowId: crypto.randomUUID(),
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

  const selectedServiceCodeIds = new Set(allocations.map((r) => r.serviceCodeId).filter(Boolean));

  // ---------------------------------------------------------------------------
  // Submit
  // ---------------------------------------------------------------------------
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const noCoverageSelected =
        !planCoverage.employees && !planCoverage.dependents && !planCoverage.separatedEmployees;
      if (noCoverageSelected) {
        addToast({
          type: 'error',
          title: 'Plan Coverage Required',
          message: 'Select at least one coverage option.',
        });
        setIsSubmitting(false);
        return;
      }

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

      const parseResult = createContractSchema.safeParse({
        contractNumber,
        startDate,
        endDate,
        programType: programType || undefined,
        currency: currency || 'PHP',
        rate: rateAmount || undefined,
        rateType:
          rateType === 'tiered'
            ? `tiered_${tierBasis}`
            : rateType === 'flat'
              ? 'monthly_fee'
              : 'pepm',
        dataDestructionRequired: dataDestructionChecked,
        retentionPeriodMonths: retentionPeriodMonths || undefined,
        premiumAccess,
        contractedHeadcount: contractedHeadcount || 0,
        billingFrequency: billingFrequency || undefined,
        billingTiming: billingTiming || undefined,
        postEmploymentSessionsAllowed: postEmploymentSessionsAllowed || undefined,
        casesCompletionWindowMonths: casesCompletionWindowMonths || undefined,
        isExtension,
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

      // Build description: for tiered rate, append tier data as JSON
      let descriptionValue = description;
      if (rateType === 'tiered') {
        // TODO [PV-backlog]: Store tiered rates in a dedicated `rate_tiers` JSONB column.
        // For now, append JSON to description so data isn't silently lost.
        const tiersPayload = { tierBasis, headcountRateMode, tiers };
        const tiersJson = JSON.stringify(tiersPayload);
        descriptionValue = descriptionValue
          ? `${descriptionValue}\n\n---TIERED_RATES_JSON---\n${tiersJson}`
          : `---TIERED_RATES_JSON---\n${tiersJson}`;
      }

      await accountsService.updateContract(accountId, contractId, {
        contractNumber,
        programType: programType || undefined,
        startDate,
        endDate,
        sessionLimit: contract?.sessionLimit ?? 0,
        description: descriptionValue || null,
        clientType: contract?.clientType ?? null,
        currency: currency || 'PHP',
        rate: rateAmount ? Number(rateAmount) : null,
        rateType:
          rateType === 'tiered'
            ? `tiered_${tierBasis}`
            : rateType === 'flat'
              ? 'monthly_fee'
              : 'pepm',
        dependentsIncluded: planCoverage.dependents,
        // Use the original stored value when the checkbox is checked so custom windows
        // (e.g. 60 or 90 days) are never silently overwritten. Falls back to 30 only
        // when the contract had 0 days (checkbox was previously unchecked).
        postEmploymentDays: planCoverage.separatedEmployees ? postEmploymentDays || 30 : 0,
        dataDestructionRequired: dataDestructionChecked,
        retentionPeriodMonths:
          dataDestructionChecked && retentionPeriodMonths ? Number(retentionPeriodMonths) : null,
        premiumAccess,
        contractedHeadcount: Number(contractedHeadcount) || 0,
        mobilizationFee: mobFeeEnabled && mobFeeAmount ? Number(mobFeeAmount) : null,
        mobilizationFeeNotes: mobFeeEnabled && mobFeeNotes ? mobFeeNotes : null,
        serviceTypeAllocations: validAllocations.length > 0 ? validAllocations : null,
        billingFrequency: billingFrequency || null,
        billingTiming: billingTiming || null,
        postEmploymentSessionsAllowed: postEmploymentSessionsAllowed
          ? Number(postEmploymentSessionsAllowed)
          : null,
        casesCompletionWindowMonths: casesCompletionWindowMonths
          ? Number(casesCompletionWindowMonths)
          : null,
        isExtension,
      });

      addToast({
        type: 'success',
        title: 'Contract updated',
        message: 'Contract details have been saved successfully.',
      });

      router.push(`/dashboard/accounts/${accountId}/contracts`);
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Loading / error states
  // ---------------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{loadError}</p>
        <Button variant="outline" asChild>
          <Link href={`/dashboard/accounts/${accountId}/contracts`}>Back to Contracts</Link>
        </Button>
      </div>
    );
  }

  const accountName = account?.name ?? 'Account';
  const contractStatus = contract
    ? (statusConfig[contract.status] ?? {
        label: contract.status,
        variant: 'secondary' as const,
      })
    : null;

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Edit Contract"
        description={`Update contract details for ${accountName}`}
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: accountName, href: `/dashboard/accounts/${accountId}` },
          { label: 'Contracts', href: `/dashboard/accounts/${accountId}/contracts` },
          { label: 'Edit Contract' },
        ]}
      />

      {contract && contractStatus && (
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={contractStatus.variant}>{contractStatus.label}</Badge>
          <span className="font-mono text-sm text-secondary-500">{contract.contractNumber}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Contract Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Contract Number */}
              <Input
                label="Contract Number"
                value={contractNumber}
                onChange={(e) => setContractNumber(e.target.value)}
                placeholder="CNT-2026-001"
                required
              />
              {/* Plan Type */}
              <NativeSelectField
                label="Plan Type"
                value={programType}
                onChange={(e) => setProgramType(e.target.value)}
                required
              >
                <option value="">Select plan</option>
                <option value="standard">Standard</option>
                <option value="enhanced">Enhanced</option>
                <option value="premium">Premium</option>
              </NativeSelectField>
              {/* Dates */}
              <Input
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
              <Input
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
              {/* Headcount */}
              <Input
                label="Contracted Headcount"
                type="number"
                min="0"
                value={contractedHeadcount}
                onChange={(e) => setContractedHeadcount(e.target.value)}
                placeholder="e.g., 500"
                required
              />
              {/* Currency */}
              <Input
                label="Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                placeholder="PHP"
              />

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

                  {/* PEPM / Flat: single amount input */}
                  {rateType !== 'tiered' && (
                    <div className="flex items-start gap-4">
                      <div className="w-56 shrink-0">
                        <Input
                          label={
                            rateType === 'pepm' ? 'Rate per Employee / Month' : 'Monthly Amount'
                          }
                          type="number"
                          step="0.01"
                          min="0"
                          value={rateAmount}
                          onChange={(e) => setRateAmount(e.target.value)}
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
                            ? 'Rate × contracted headcount, billed monthly.'
                            : 'Fixed monthly fee regardless of headcount or sessions used.'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Tiered: tier table builder */}
                  {rateType === 'tiered' && (
                    <div>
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

                      {/* Tier table */}
                      <div className="overflow-hidden rounded-xl border-2 border-secondary-100">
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

                        <div className="divide-y divide-secondary-100 bg-white">
                          {tiers.map((tier, idx) => (
                            <div
                              key={tier.id}
                              className="grid grid-cols-[140px_140px_1fr_36px] items-center gap-3 px-4 py-2.5"
                            >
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
                    </div>
                  )}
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
                </div>
              </div>

              {/* ── Service Type Allocations ── */}
              <div className="md:col-span-2">
                <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50/40">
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

                  {allocations.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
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
                        <div className="hidden items-center gap-3 px-4 py-2 lg:grid lg:grid-cols-[minmax(180px,1fr)_260px_130px_160px_120px_40px]">
                          <p className="text-xs font-medium uppercase tracking-wider text-secondary-500">
                            Service Type
                          </p>
                          <p className="text-xs font-medium uppercase tracking-wider text-secondary-500">
                            Modality &amp; Price / Session
                          </p>
                          <p className="text-xs font-medium uppercase tracking-wider text-secondary-500">
                            Billing
                          </p>
                          <p className="text-xs font-medium uppercase tracking-wider text-secondary-500">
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
                              {/* Service type dropdown */}
                              <select
                                value={row.serviceCodeId}
                                onChange={(e) =>
                                  updateAllocationField(row.rowId, 'serviceCodeId', e.target.value)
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

                              {/* Modality + Price pairs */}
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

                              <div className="flex flex-wrap items-center gap-2 lg:contents">
                                {/* Billing type pill */}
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

                                {/* Sessions input or ∞ pill */}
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

                                {/* Unlimited toggle */}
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

                                {/* Remove */}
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
                  <div className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-secondary-900">Mobilization Fee</p>
                      <p className="text-xs text-secondary-500">
                        Optional one-time fee charged at the start of this contract
                      </p>
                    </div>
                    <label
                      htmlFor="editMobFeeToggle"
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
                          id="editMobFeeToggle"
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

                  {mobFeeEnabled && (
                    <div className="border-t-2 border-secondary-100 px-4 py-4">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                            Amount <span className="text-danger-500">*</span>
                          </label>
                          <div className="flex h-12 overflow-hidden rounded-xl border-2 border-secondary-200 bg-white transition-all duration-200 focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/10">
                            <div className="flex shrink-0 items-center border-r-2 border-secondary-200 bg-secondary-50 px-3 text-sm font-medium text-secondary-600">
                              {currency || 'PHP'}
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
                        </div>
                        <div>
                          <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                            Notes{' '}
                            <span className="ml-1 font-normal text-secondary-400">(optional)</span>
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

              {/* Description */}
              <div className="md:col-span-2">
                <Textarea
                  label="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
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
                    <NativeSelectField
                      label="Billing Frequency"
                      value={billingFrequency}
                      onChange={(e) => setBillingFrequency(e.target.value)}
                    >
                      <option value="">Select frequency</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="semi_annual">Semi-Annual</option>
                      <option value="annual">Annual</option>
                      <option value="one_time">One-Time</option>
                    </NativeSelectField>
                    <NativeSelectField
                      label="Billing Timing"
                      value={billingTiming}
                      onChange={(e) => setBillingTiming(e.target.value)}
                    >
                      <option value="">Select timing</option>
                      <option value="advance">Advance (Upfront)</option>
                      <option value="arrears">Arrears (After service)</option>
                    </NativeSelectField>
                    <Input
                      label="Post-Employment Sessions Allowed"
                      type="number"
                      min="0"
                      value={postEmploymentSessionsAllowed}
                      onChange={(e) => setPostEmploymentSessionsAllowed(e.target.value)}
                      placeholder="e.g., 6"
                      hint="Max sessions available after employee separation"
                    />
                    <Input
                      label="Cases Completion Window (months)"
                      type="number"
                      min="1"
                      value={casesCompletionWindowMonths}
                      onChange={(e) => setCasesCompletionWindowMonths(e.target.value)}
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
                          id="editDataDestructionRequired"
                          checked={dataDestructionChecked}
                          onChange={(e) => setDataDestructionChecked(e.target.checked)}
                          className="h-4 w-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                        />
                        <div>
                          <p className="text-sm font-medium text-secondary-800">
                            Data Destruction Required
                          </p>
                          <p className="text-xs text-secondary-400">
                            Client requires certified destruction of data after the retention period
                          </p>
                        </div>
                      </label>
                    </div>
                    {dataDestructionChecked && (
                      <Input
                        label="Retention Period (months)"
                        type="number"
                        min={1}
                        max={120}
                        value={retentionPeriodMonths}
                        onChange={(e) => setRetentionPeriodMonths(e.target.value)}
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
                          id="editPremiumAccess"
                          checked={premiumAccess}
                          onChange={(e) => setPremiumAccess(e.target.checked)}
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
                          id="editIsExtension"
                          checked={isExtension}
                          onChange={(e) => setIsExtension(e.target.checked)}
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
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href={`/dashboard/accounts/${accountId}/contracts`}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
