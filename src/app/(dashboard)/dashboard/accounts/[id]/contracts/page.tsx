'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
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
  NativeSelectField,
  ServiceTypeAllocationBuilder,
  Checkbox,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  FieldError,
} from '@/components/ui';
import type { AllocationRow } from '@/components/ui';
import {
  accountsService,
  Account,
  Contract,
  HeadcountHistory,
  serviceCodesService,
  ServiceCode,
  referenceDataService,
  ReferenceItem,
} from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useModulePermissions } from '@/hooks/usePermission';
import {
  createContractSchema,
  extendContractSchema,
  type ExtendContractFormData,
} from '@/lib/validators/account-schemas';
import type { CreateContractFormData } from '@/lib/validators/account-schemas';
import { cn } from '@/lib/cn';

// Human-readable labels for known modality values (used in read-only contract view).
const MODALITY_LABELS: Record<string, string> = {
  face_to_face: 'F2F',
  online: 'Online',
  pv_office: 'PV Office',
  client_office: 'Client Site',
};

// Human-readable labels for headcount-history source values.
const SOURCE_LABELS: Record<string, string> = {
  manual: 'quarterly update',
  contract_creation: 'contract',
};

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

export default function AccountContractsPage() {
  const params = useParams();
  const accountId = params.id as string;
  const { addToast } = useToast();
  const { formRef: contractFormRef, onValidationError: onContractValidationErrorBase } =
    useFormValidation();
  const { canCreate, canUpdate } = useModulePermissions('eap_contract');
  const [showNewContract, setShowNewContract] = useState(false);

  // RHF — main contract create form (scalar required fields)
  const {
    register: registerContract,
    handleSubmit: handleSubmitContract,
    watch: watchContract,
    reset: resetContract,
    formState: { errors: contractFieldErrors },
  } = useForm<CreateContractFormData>({
    resolver: zodResolver(createContractSchema),
    mode: 'onTouched',
    defaultValues: {
      contractNumber: '',
      startDate: '',
      endDate: '',
      contractedHeadcount: 0,
      currency: 'PHP',
    },
  });

  // RHF — extend contract dialog
  const {
    register: registerExtend,
    handleSubmit: handleSubmitExtend,
    reset: resetExtend,
    formState: { errors: extendErrors },
  } = useForm<ExtendContractFormData>({
    resolver: zodResolver(extendContractSchema),
    mode: 'onTouched',
  });

  const newContractNumber = watchContract('contractNumber') ?? '';
  const newStartDate = watchContract('startDate') ?? '';
  const newEndDate = watchContract('endDate') ?? '';
  // programType is optional but we watch it for display purposes
  const newProgramType = watchContract('programType') ?? '';

  const [mobFeeEnabled, setMobFeeEnabled] = useState(false);
  const [mobFeeAmount, setMobFeeAmount] = useState('');
  const [mobFeeNotes, setMobFeeNotes] = useState('');
  const [rateType, setRateType] = useState<'pepm' | 'flat' | 'tiered'>('pepm');
  const [rateAmount, setRateAmount] = useState('');
  const [tierBasis, setTierBasis] = useState<'utilization' | 'headcount'>('headcount');
  const [headcountRateMode, setHeadcountRateMode] = useState<'pepm' | 'fixed'>('pepm');
  const [description, setDescription] = useState('');
  const [billingFrequency, setBillingFrequency] = useState('');
  const [billingTiming, setBillingTiming] = useState('');
  const [premiumAccess, setPremiumAccess] = useState(false);
  const [postEmploymentSessionsAllowed, setPostEmploymentSessionsAllowed] = useState('');
  const [casesCompletionWindowMonths, setCasesCompletionWindowMonths] = useState('');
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
  const [headcountHistory, setHeadcountHistory] = useState<HeadcountHistory[]>([]);
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);
  const [modalityItems, setModalityItems] = useState<ReferenceItem[]>([]);
  const [planTypeItems, setPlanTypeItems] = useState<ReferenceItem[]>([]);
  const [allocations, setAllocations] = useState<AllocationRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [coverageError, setCoverageError] = useState(false);

  // Wrap the base validation-error handler to also flag coverage errors
  // so ALL errors are visible on the first "Create Contract" click — not just
  // the RHF-tracked scalar fields.
  const onContractValidationError = () => {
    const noCoverage =
      !planCoverage.employees && !planCoverage.dependents && !planCoverage.separatedEmployees;
    if (noCoverage) setCoverageError(true);
    onContractValidationErrorBase();
  };

  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  // Extend Contract dialog state
  const [extendContractTarget, setExtendContractTarget] = useState<Contract | null>(null);
  const [isExtending, setIsExtending] = useState(false);

  // ---------------------------------------------------------------------------
  // Latest headcount — pre-fill from the most recent source (contract OR headcount_history),
  // picking whichever has the later effective/start date.
  // Placed here (before any early returns) to satisfy React Rules of Hooks.
  // ---------------------------------------------------------------------------
  const latestHeadcount = useMemo(() => {
    let bestDate = 0; // epoch — any valid date will be > this
    let bestHeadcount = 0;
    let bestSource = '';

    // Candidate 1: most recent contract's contractedHeadcount (by startDate).
    // Use >= so that when multiple contracts share the same startDate the
    // last one in the array (i.e. the most recently created) wins.
    for (const c of contracts) {
      const d = new Date(c.startDate).getTime();
      if (c.contractedHeadcount > 0 && d >= bestDate) {
        bestDate = d;
        bestHeadcount = c.contractedHeadcount;
        bestSource = 'contract';
      }
    }

    // Candidate 2: most recent headcount_history record (by effectiveDate).
    // Backend returns records sorted DESC by effectiveDate, so index 0 is the latest.
    // Sort client-side as a safety net in case the order changes.
    const sortedHistory = [...headcountHistory].sort(
      (a, b) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime(),
    );
    const latestHistory = sortedHistory[0];
    if (latestHistory !== undefined) {
      const d = new Date(latestHistory.effectiveDate).getTime();
      if (latestHistory.headcount > 0 && d >= bestDate) {
        bestDate = d;
        bestHeadcount = latestHistory.headcount;
        bestSource = SOURCE_LABELS[latestHistory.source] ?? latestHistory.source;
      }
    }

    return { value: bestHeadcount, source: bestSource };
  }, [contracts, headcountHistory]);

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

        // Fetch modality reference items — non-fatal.
        try {
          const modalityRes = await referenceDataService.getByCategory('modality');
          if (!cancelled) {
            setModalityItems(modalityRes.data.data.filter((m) => m.isActive));
          }
        } catch {
          // Modality ref data unavailable — fallback to F2F + Online defaults.
        }

        // Fetch EAP plan type reference items — non-fatal.
        try {
          const planTypeRes = await referenceDataService.getByCategory('eap_plan_type');
          if (!cancelled) {
            setPlanTypeItems(planTypeRes.data.data.filter((p) => p.isActive));
          }
        } catch {
          // Plan type ref data unavailable — options will be empty.
        }

        // Fetch account-level headcount history — non-fatal.
        // Used to pre-fill Initial Headcount when creating a new contract.
        try {
          const headcountRes = await accountsService.getHeadcount(accountId);
          if (!cancelled) {
            setHeadcountHistory(headcountRes.data.data);
          }
        } catch {
          // Headcount history unavailable — pre-fill will fall back to contract data only.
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
  // RHF submit handler for the create contract form
  // Data contains the Zod-validated scalar fields; complex state (tiers, allocations, planCoverage)
  // is accessed via module-level state and merged here.
  const onCreateContract = async (data: CreateContractFormData) => {
    setIsSubmitting(true);

    try {
      // Validate form data against Zod schema before submitting to the API.
      // This catches the dataDestructionRequired → retentionPeriodMonths conditional
      // and the retentionPeriodMonths range (1–120) client-side, not just via HTML `required`.
      // Build validated allocations — skip rows with no service type chosen.
      // unlimited = true  → sessionLimit: null
      // unlimited = false → sessionLimit: the entered number (fallback 0)
      // Validate: every active modality must have a price.
      const missingModalityPrice = allocations
        .filter((r) => r.serviceCodeId !== '')
        .some((r) =>
          r.activeModalities.some(
            (v) => r.modalityPrices[v] === '' || r.modalityPrices[v] === undefined,
          ),
        );
      if (missingModalityPrice) {
        addToast({
          type: 'error',
          title: 'Price Required',
          message: 'Enter a price per session for each selected modality.',
        });
        setIsSubmitting(false);
        return;
      }

      // Validate: every allocation row must have a session limit or unlimited checked.
      const missingSessionLimit = allocations
        .filter((r) => r.serviceCodeId !== '')
        .some((r) => !r.unlimited && (r.sessionLimit === '' || r.sessionLimit === undefined));
      if (missingSessionLimit) {
        addToast({
          type: 'error',
          title: 'Sessions Required',
          message: 'Enter a session limit or toggle Unlimited for each service type.',
        });
        setIsSubmitting(false);
        return;
      }

      const validAllocations = allocations
        .filter((r) => r.serviceCodeId !== '')
        .map((r) => {
          const modalityPrices: Record<string, number | null> = {};
          r.activeModalities.forEach((v) => {
            const raw = r.modalityPrices[v];
            modalityPrices[v] = raw !== '' && raw !== undefined ? Number(raw) : null;
          });
          return {
            serviceCodeId: r.serviceCodeId,
            billingType: r.billingType,
            modalities: r.activeModalities,
            modalityPrices,
            sessionLimit: r.unlimited ? null : Number(r.sessionLimit) || 0,
          };
        });

      const noCoverageSelected =
        !planCoverage.employees && !planCoverage.dependents && !planCoverage.separatedEmployees;
      if (noCoverageSelected) {
        setCoverageError(true);
        addToast({
          type: 'error',
          title: 'Plan Coverage Required',
          message:
            'Select at least one coverage option (Employees, Dependents, or Separated Employees).',
        });
        setIsSubmitting(false);
        return;
      }
      setCoverageError(false);

      // RHF zodResolver already validated contractNumber, startDate, endDate, contractedHeadcount.
      // Build description: for tiered rate, append tier data as JSON so it isn't silently lost.
      let descriptionValue = description;
      if (rateType === 'tiered') {
        const tiersPayload = { tierBasis, headcountRateMode, tiers };
        const tiersJson = JSON.stringify(tiersPayload);
        descriptionValue = descriptionValue
          ? `${descriptionValue}\n\n---TIERED_RATES_JSON---\n${tiersJson}`
          : `---TIERED_RATES_JSON---\n${tiersJson}`;
      }

      // Resolve the API rateType value from local state.
      const resolvedRateType =
        rateType === 'tiered'
          ? `tiered_${tierBasis}`
          : rateType === 'flat'
            ? 'monthly_fee'
            : 'pepm';

      const response = await accountsService.createContract(accountId, {
        contractNumber: data.contractNumber,
        programType: data.programType ?? null,
        startDate: data.startDate,
        endDate: data.endDate,
        sessionLimit: 0,
        description: descriptionValue || null,
        clientType: null,
        currency: data.currency || 'PHP',
        rate: rateAmount ? Number(rateAmount) : null,
        rateType: resolvedRateType,
        dependentsIncluded: planCoverage.dependents,
        postEmploymentDays: planCoverage.separatedEmployees ? 30 : 0,
        dataDestructionRequired: false,
        retentionPeriodMonths: null,
        premiumAccess,
        contractedHeadcount: data.contractedHeadcount ?? 0,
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
        isExtension: false,
      });
      setContracts((prev) => [...prev, response.data.data]);

      // Refresh headcount history — createContract seeds a headcount_history
      // record on the backend, so the latestHeadcount memo stays accurate for
      // the next new-contract form.
      try {
        const headcountRes = await accountsService.getHeadcount(accountId);
        setHeadcountHistory(headcountRes.data.data);
      } catch {
        // Non-fatal — latestHeadcount falls back to contract data.
      }

      setShowNewContract(false);
      setCoverageError(false);
      resetContract();
      setMobFeeEnabled(false);
      setMobFeeAmount('');
      setMobFeeNotes('');
      setRateAmount('');
      setDescription('');
      setBillingFrequency('');
      setBillingTiming('');
      setPremiumAccess(false);
      setPostEmploymentSessionsAllowed('');
      setCasesCompletionWindowMonths('');
      setAllocations([]);
      setRateType('pepm');
      setTierBasis('headcount');
      setHeadcountRateMode('pepm');
      setTiers([
        { id: `t-${Date.now()}`, rangeFrom: '', rangeTo: '', pepmRate: '', fixedRate: '' },
      ]);
      setPlanCoverage({ employees: false, dependents: false, separatedEmployees: false });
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

  const onExtendContract = async (extendData: ExtendContractFormData) => {
    if (!extendContractTarget) return;
    setIsExtending(true);
    try {
      const src = extendContractTarget;
      const response = await accountsService.createContract(accountId, {
        contractNumber: src.contractNumber,
        programType: src.programType ?? '',
        startDate: extendData.startDate,
        endDate: extendData.endDate,
        sessionLimit: 0,
        description: null,
        clientType: src.clientType ?? null,
        currency: src.currency || 'PHP',
        rate: src.rate,
        rateType: src.rateType ?? null,
        dependentsIncluded: src.dependentsIncluded,
        postEmploymentDays: src.postEmploymentDays ?? 0,
        dataDestructionRequired: false,
        retentionPeriodMonths: null,
        premiumAccess: src.premiumAccess,
        contractedHeadcount: src.contractedHeadcount ?? 0,
        mobilizationFee: null,
        mobilizationFeeNotes: null,
        serviceTypeAllocations: src.serviceTypeAllocations ?? null,
        billingFrequency: src.billingFrequency ?? null,
        billingTiming: src.billingTiming ?? null,
        postEmploymentSessionsAllowed: src.postEmploymentSessionsAllowed ?? null,
        casesCompletionWindowMonths: src.casesCompletionWindowMonths ?? null,
        isExtension: true,
      });
      setContracts((prev) => [...prev, response.data.data]);

      // Refresh headcount history — extension contract seeds a headcount_history record.
      try {
        const headcountRes = await accountsService.getHeadcount(accountId);
        setHeadcountHistory(headcountRes.data.data);
      } catch {
        // Non-fatal — latestHeadcount falls back to contract data.
      }

      setExtendContractTarget(null);
      resetExtend();
      addToast({ type: 'success', title: 'Extended', message: 'Extension contract created.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsExtending(false);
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

  // ---------------------------------------------------------------------------
  // Tier row helpers (for tiered rate section in the create form)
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

  // ---------------------------------------------------------------------------
  // Contract status badge config (for list view)
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  // Form validity gate — drives the Create Contract button disabled state
  // RHF validates required scalar fields; complex state is checked below.
  // ---------------------------------------------------------------------------
  const hasCoverage =
    planCoverage.employees || planCoverage.dependents || planCoverage.separatedEmployees;
  const filledAllocations = allocations.filter((r) => r.serviceCodeId !== '');
  const allocationsComplete =
    filledAllocations.length === 0 ||
    filledAllocations.every(
      (r) =>
        r.activeModalities.every(
          (v) => r.modalityPrices[v] !== '' && r.modalityPrices[v] !== undefined,
        ) &&
        (r.unlimited || (r.sessionLimit !== '' && r.sessionLimit !== undefined)),
    );
  const _isFormValid =
    newContractNumber.trim() !== '' &&
    newProgramType !== '' &&
    newStartDate !== '' &&
    newEndDate !== '' &&
    hasCoverage &&
    allocationsComplete;
  void _isFormValid; // Suppress unused warning — kept for button disabled logic

  // Inline field errors — driven by RHF formState.errors for registered fields
  const contractErrors = {
    contractNumber: contractFieldErrors.contractNumber?.message,
    programType: contractFieldErrors.programType?.message,
    startDate: contractFieldErrors.startDate?.message,
    endDate: contractFieldErrors.endDate?.message,
    contractedHeadcount: contractFieldErrors.contractedHeadcount?.message,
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
          canCreate ? (
            <Button
              size="sm"
              onClick={() => {
                if (!showNewContract) {
                  // Reset form with the latest headcount so the Initial Headcount
                  // field is pre-filled correctly. RHF's defaultValues (contractedHeadcount: 0)
                  // would otherwise override the HTML defaultValue prop via the ref callback.
                  resetContract({
                    contractNumber: '',
                    startDate: '',
                    endDate: '',
                    contractedHeadcount: latestHeadcount.value > 0 ? latestHeadcount.value : 0,
                    currency: 'PHP',
                  });
                }
                setShowNewContract(!showNewContract);
              }}
            >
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
          ) : undefined
        }
      />

      {showNewContract && (
        <Card>
          <CardHeader>
            <CardTitle>New Contract</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              ref={contractFormRef}
              noValidate
              onSubmit={handleSubmitContract(onCreateContract, onContractValidationError)}
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  label="Contract Number"
                  placeholder="CNT-2026-001"
                  required
                  {...registerContract('contractNumber')}
                  error={contractErrors.contractNumber}
                />
                <div>
                  <NativeSelectField
                    label="Plan Type"
                    required
                    {...registerContract('programType')}
                    error={contractErrors.programType}
                  >
                    <option value="">Select plan</option>
                    {planTypeItems.map((pt) => (
                      <option key={pt.value} value={pt.value}>
                        {pt.label}
                      </option>
                    ))}
                  </NativeSelectField>
                  <p className="mt-1.5 text-xs text-secondary-400">
                    Options sourced from reference table · Cannot be deleted
                  </p>
                </div>
                <Input
                  label="Start Date"
                  type="date"
                  required
                  {...registerContract('startDate')}
                  error={contractErrors.startDate}
                />
                <Input
                  label="End Date"
                  type="date"
                  required
                  {...registerContract('endDate')}
                  error={contractErrors.endDate}
                />
                {/*
                  Pre-fill is driven by resetContract() in the "New Contract" button
                  handler — it passes latestHeadcount.value into RHF's internal state.
                  Do NOT use HTML defaultValue here; RHF overrides it via the ref callback.
                */}
                <Input
                  label="Initial Headcount"
                  type="number"
                  min="0"
                  placeholder="e.g., 500"
                  hint={
                    latestHeadcount.value > 0
                      ? `Latest headcount: ${latestHeadcount.value.toLocaleString()} (from ${latestHeadcount.source}) · Will create a new headcount record`
                      : 'Can be updated quarterly'
                  }
                  required
                  {...registerContract('contractedHeadcount')}
                  error={contractErrors.contractedHeadcount}
                />
                <Input label="Currency" placeholder="PHP" {...registerContract('currency')} />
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
                              ? 'border-primary-500 bg-ivory shadow-sm ring-4 ring-primary-500/10'
                              : 'border-secondary-200 bg-ivory hover:border-secondary-300',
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
                                  ? 'bg-ivory text-secondary-900 shadow-sm'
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
                            id="rate"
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
                                      ? 'bg-ivory text-secondary-900 shadow-sm'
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
                          <div className="divide-y divide-secondary-100 bg-ivory">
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
                                    className="h-full w-full bg-ivory px-2 text-sm text-secondary-900 placeholder:text-secondary-300 focus:outline-none"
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
                      </div>
                    )}
                  </div>
                </div>
                {/* ── Plan Coverage ── */}
                <div className="md:col-span-2">
                  <div
                    className={cn(
                      'rounded-xl border-2 p-4 transition-colors duration-200',
                      coverageError
                        ? 'border-danger-400 bg-danger-50/30'
                        : !planCoverage.employees &&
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
                            onClick={() => {
                              setPlanCoverage((prev) => ({ ...prev, [key]: !prev[key] }));
                              setCoverageError(false);
                            }}
                            aria-pressed={checked}
                            className={cn(
                              'flex items-start gap-3 rounded-xl border-2 px-4 py-3 text-left transition-all duration-200',
                              checked
                                ? 'border-primary-500 bg-ivory shadow-sm ring-4 ring-primary-500/10'
                                : 'border-secondary-200 bg-ivory hover:border-secondary-300',
                            )}
                          >
                            {/* Custom checkbox */}
                            <div
                              className={cn(
                                'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 transition-all duration-200',
                                checked
                                  ? 'border-primary-500 bg-primary-500'
                                  : 'border-secondary-300 bg-ivory',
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
                    <FieldError
                      message={coverageError ? 'Select at least one coverage type' : undefined}
                    />

                    {planCoverage.separatedEmployees && (
                      <div className="mt-4 grid grid-cols-1 gap-4 border-t-2 border-secondary-100 pt-4 sm:grid-cols-2">
                        <Input
                          id="postEmploymentSessionsAllowed"
                          label="Post-Employment Sessions Allowed"
                          type="number"
                          min="0"
                          value={postEmploymentSessionsAllowed}
                          onChange={(e) => setPostEmploymentSessionsAllowed(e.target.value)}
                          placeholder="e.g., 6"
                          hint="Max sessions available after employee separation"
                        />
                        <Input
                          id="casesCompletionWindowMonths"
                          label="Cases Completion Window (months)"
                          type="number"
                          min="1"
                          value={casesCompletionWindowMonths}
                          onChange={(e) => setCasesCompletionWindowMonths(e.target.value)}
                          placeholder="e.g., 3"
                          hint="Months after contract end to close open cases"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* ── Service Type Allocations ── */}
                <div className="md:col-span-2">
                  <ServiceTypeAllocationBuilder
                    allocations={allocations}
                    serviceCodes={serviceCodes}
                    modalityItems={modalityItems}
                    onChange={setAllocations}
                    priceRequired
                  />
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
                                : 'border-secondary-300 bg-ivory',
                            )}
                          />
                          <div
                            className={cn(
                              'absolute top-0.5 h-5 w-5 rounded-full bg-ivory shadow-sm transition-all duration-200',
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
                    id="description"
                    label="Description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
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
                        id="billingFrequency"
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
                        id="billingTiming"
                        label="Billing Timing"
                        value={billingTiming}
                        onChange={(e) => setBillingTiming(e.target.value)}
                      >
                        <option value="">Select timing</option>
                        <option value="advance">Advance (Upfront)</option>
                        <option value="arrears">Arrears (After service)</option>
                      </NativeSelectField>
                    </div>
                  </div>
                </div>

                {/* ── Compliance & Contract Flags ── */}
                <div className="md:col-span-2">
                  <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50/40 p-4">
                    <p className="mb-3 text-sm font-semibold text-secondary-900">
                      Compliance &amp; Flags
                    </p>
                    {/* Premium Access */}
                    <div className="rounded-xl border-2 border-secondary-200 bg-ivory px-4 py-3 transition-colors hover:border-secondary-300">
                      <Checkbox
                        id="createPremiumAccess"
                        checked={premiumAccess}
                        onCheckedChange={(v) => setPremiumAccess(v === true)}
                        label="Premium Access"
                        description="Enables Wellbeing Screening Reports for this account"
                        size="sm"
                      />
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
                    setCoverageError(false);
                    setMobFeeEnabled(false);
                    setMobFeeAmount('');
                    setMobFeeNotes('');
                    setRateAmount('');
                    setDescription('');
                    setBillingFrequency('');
                    setBillingTiming('');
                    setPremiumAccess(false);
                    setPostEmploymentSessionsAllowed('');
                    setCasesCompletionWindowMonths('');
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
                <Button type="submit" isLoading={isSubmitting} loadingText="Creating...">
                  Create Contract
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
                          <span className="rounded-xl bg-secondary-100 px-1.5 py-0.5 text-xs font-medium text-secondary-700">
                            Employees
                          </span>
                          {contract.dependentsIncluded && (
                            <span className="rounded-xl bg-secondary-100 px-1.5 py-0.5 text-xs font-medium text-secondary-700">
                              Dependents
                            </span>
                          )}
                          {(contract.postEmploymentDays ?? 0) > 0 && (
                            <span className="rounded-xl bg-secondary-100 px-1.5 py-0.5 text-xs font-medium text-secondary-700">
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
                              // Support both new (modalities[]) and legacy (modality string) formats.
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
                              const billingLabel = alloc.billingType === 'ppu' ? 'PPU' : 'Plan';
                              const sessionLabel =
                                alloc.sessionLimit === null
                                  ? '∞ Unlimited'
                                  : `${alloc.sessionLimit} ${alloc.billingType === 'ppu' ? 'cap' : 'included'}`;
                              const fmt = (n: number) =>
                                Number(n).toLocaleString(undefined, {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                });
                              const priceLabel = (() => {
                                const prices: string[] = [];
                                if (alloc.modalityPrices) {
                                  // New format
                                  activeModalities.forEach((v) => {
                                    const p = alloc.modalityPrices![v];
                                    if (p !== null && p !== undefined) {
                                      const lbl =
                                        modalityItems.find((m) => m.value === v)?.label ??
                                        MODALITY_LABELS[v] ??
                                        v;
                                      prices.push(`${lbl}: ${contract.currency} ${fmt(p)}`);
                                    }
                                  });
                                } else {
                                  // Legacy format
                                  if (
                                    (alloc.modality === 'face_to_face' ||
                                      alloc.modality === 'both') &&
                                    alloc.faceToFacePrice !== null &&
                                    alloc.faceToFacePrice !== undefined
                                  ) {
                                    prices.push(
                                      `F2F: ${contract.currency} ${fmt(alloc.faceToFacePrice)}`,
                                    );
                                  }
                                  if (
                                    (alloc.modality === 'online' || alloc.modality === 'both') &&
                                    alloc.onlinePrice !== null &&
                                    alloc.onlinePrice !== undefined
                                  ) {
                                    prices.push(
                                      `Online: ${contract.currency} ${fmt(alloc.onlinePrice)}`,
                                    );
                                  }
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
                      {(contract.status === 'expired' || statusKey === 'expired') && canCreate && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setExtendContractTarget(contract);
                            resetExtend();
                          }}
                        >
                          Extend Contract
                        </Button>
                      )}
                      {contract.status === 'draft' && canUpdate && (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => void handleStatusUpdate(contract.id, 'active')}
                          disabled={updatingStatus === contract.id}
                        >
                          {updatingStatus === contract.id ? 'Activating...' : 'Activate'}
                        </Button>
                      )}
                      {contract.status === 'active' && canUpdate && (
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
                      {canUpdate && (
                        <Button variant="outline" size="sm" asChild>
                          <Link
                            href={`/dashboard/accounts/${accountId}/contracts/${contract.id}/edit`}
                          >
                            Edit Contract
                          </Link>
                        </Button>
                      )}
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

      {/* ── Extend Contract Dialog ── */}
      <Dialog
        open={extendContractTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setExtendContractTarget(null);
            resetExtend();
          }
        }}
      >
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Extend Contract</DialogTitle>
            <DialogDescription>
              Create a new contract extending {extendContractTarget?.contractNumber}. Pre-filled
              fields carry over from the original.
            </DialogDescription>
          </DialogHeader>
          <form
            noValidate
            onSubmit={handleSubmitExtend(onExtendContract, onContractValidationError)}
            className="space-y-4"
          >
            <Input
              label="New Start Date"
              type="date"
              required
              {...registerExtend('startDate')}
              error={extendErrors.startDate?.message}
            />
            <Input
              label="New End Date"
              type="date"
              required
              {...registerExtend('endDate')}
              error={extendErrors.endDate?.message}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" type="button">
                  Cancel
                </Button>
              </DialogClose>
              {canCreate && (
                <Button type="submit" isLoading={isExtending} loadingText="Extending...">
                  Create Extension
                </Button>
              )}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
