'use client';

import { useState, useEffect } from 'react';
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
} from '@/components/ui';
import {
  accountsService,
  Account,
  Contract,
  serviceCodesService,
  ServiceCode,
  referenceDataService,
  ReferenceItem,
} from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { cn } from '@/lib/cn';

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

function DetailItem({
  label,
  value,
  className,
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div className={className}>
      <p className="text-xs font-medium uppercase tracking-wide text-secondary-400">{label}</p>
      <div className="mt-1 text-sm font-medium text-secondary-900">{value}</div>
    </div>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className="h-px flex-1 bg-secondary-100" />
      <p className="text-xs font-semibold uppercase tracking-widest text-secondary-400">
        {children}
      </p>
      <div className="h-px flex-1 bg-secondary-100" />
    </div>
  );
}

export default function ViewContractPage() {
  const params = useParams();
  const accountId = params.id as string;
  const contractId = params.contractId as string;

  const [account, setAccount] = useState<Account | null>(null);
  const [contract, setContract] = useState<Contract | null>(null);
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);
  const [modalityItems, setModalityItems] = useState<ReferenceItem[]>([]);

  const MODALITY_LABELS: Record<string, string> = {
    face_to_face: 'F2F',
    online: 'Online',
    pv_office: 'PV Office',
    client_office: 'Client Site',
  };
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
          setContract(contractRes.data.data);
        }
        try {
          const page1 = await serviceCodesService.list({ page: 1, limit: 100 });
          const all = [...page1.data.data];
          if (page1.data.meta.total > 100) {
            const page2 = await serviceCodesService.list({ page: 2, limit: 100 });
            all.push(...page2.data.data);
          }
          if (!cancelled) setServiceCodes(all.filter((sc) => sc.isActive));
        } catch {
          /* service codes unavailable */
        }

        try {
          const modalityRes = await referenceDataService.getByCategory('modality');
          if (!cancelled) setModalityItems(modalityRes.data.data.filter((m) => m.isActive));
        } catch {
          /* modality ref data unavailable — fallback to MODALITY_LABELS map */
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [accountId, contractId]);

  // ── Helpers ───────────────────────────────────────────────────────────────
  const getServiceCodeName = (id: string) =>
    serviceCodes.find((s) => s.id === id)?.name ?? id.slice(0, 8) + '…';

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

  const getDisplayDescription = (desc: string | null): string | null => {
    if (!desc) return null;
    const marker = '---TIERED_RATES_JSON---\n';
    const idx = desc.indexOf(marker);
    if (idx === -1) return desc;
    return desc.slice(0, idx).replace(/\n\n$/, '').trim() || null;
  };

  interface TieredRatesPayload {
    tierBasis: 'utilization' | 'headcount';
    headcountRateMode: 'pepm' | 'fixed';
    tiers: {
      id: string;
      rangeFrom: string;
      rangeTo: string;
      pepmRate: string;
      fixedRate: string;
    }[];
  }

  const parseTieredRates = (desc: string | null): TieredRatesPayload | null => {
    if (!desc) return null;
    const marker = '---TIERED_RATES_JSON---\n';
    const idx = desc.indexOf(marker);
    if (idx === -1) return null;
    try {
      return JSON.parse(desc.slice(idx + marker.length)) as TieredRatesPayload;
    } catch {
      return null;
    }
  };

  // ── Loading / error states ────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error ?? 'Contract not found.'}</p>
        <Button variant="outline" asChild>
          <Link href={`/dashboard/accounts/${accountId}/contracts`}>Back to Contracts</Link>
        </Button>
      </div>
    );
  }

  const accountName = account?.name ?? 'Account';
  const statusKey =
    contract.status ?? (new Date(contract.endDate) < new Date() ? 'expired' : 'active');
  const status = statusConfig[statusKey] ?? { label: statusKey, variant: 'secondary' as const };
  const displayDesc = getDisplayDescription(contract.description);
  const tieredRates = parseTieredRates(contract.description);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Contract ${contract.contractNumber}`}
        description={`Details for ${accountName}`}
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: accountName, href: `/dashboard/accounts/${accountId}` },
          { label: 'Contracts', href: `/dashboard/accounts/${accountId}/contracts` },
          { label: contract.contractNumber },
        ]}
      />

      {/* ── Status banner ── */}
      <div
        className={cn(
          'flex items-center gap-3 rounded-2xl border-2 px-5 py-4',
          statusKey === 'active' && 'border-success-200 bg-success-50/60',
          statusKey === 'draft' && 'border-warning-200 bg-warning-50/60',
          statusKey === 'expired' && 'border-secondary-200 bg-secondary-50',
          statusKey === 'terminated' && 'border-danger-200 bg-danger-50/60',
          statusKey === 'pending' && 'border-warning-200 bg-warning-50/60',
        )}
      >
        <Badge variant={status.variant} className="text-sm">
          {status.label}
        </Badge>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-semibold text-secondary-900">
            {contract.programType
              ? contract.programType.charAt(0).toUpperCase() + contract.programType.slice(1)
              : 'No plan type'}
          </span>
          <span className="text-sm text-secondary-400">
            {new Date(contract.startDate).toLocaleDateString()} –{' '}
            {new Date(contract.endDate).toLocaleDateString()}
          </span>
        </div>
        <div className="ml-auto flex shrink-0 flex-wrap gap-2">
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
      </div>

      {/* ── KPI cards ── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          {
            label: 'Sessions Used',
            value: contract.sessionsUsed,
            sub: `/ ${contract.sessionLimit} total`,
          },
          {
            label: 'Headcount',
            value: contract.contractedHeadcount.toLocaleString(),
            sub: 'contracted',
          },
          {
            label: 'Duration',
            value: (() => {
              const s = new Date(contract.startDate),
                e = new Date(contract.endDate);
              const months =
                (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
              return `${months} mo`;
            })(),
            sub: 'contract length',
          },
          {
            label: 'Service Types',
            value: contract.serviceTypeAllocations?.length ?? 0,
            sub: 'allocated',
          },
        ].map(({ label, value, sub }) => (
          <div
            key={label}
            className="rounded-2xl border-2 border-secondary-100 bg-white p-4 text-center"
          >
            <p className="text-2xl font-bold tabular-nums text-secondary-900">{value}</p>
            <p className="mt-0.5 text-xs text-secondary-400">{sub}</p>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-secondary-500">
              {label}
            </p>
          </div>
        ))}
      </div>

      {/* ── Contract Details ── */}
      <Card>
        <CardHeader>
          <CardTitle>Contract Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Core */}
          <div>
            <SectionHeader>Core Information</SectionHeader>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-4">
              <DetailItem
                label="Contract Number"
                value={<span className="font-mono">{contract.contractNumber}</span>}
              />
              <DetailItem
                label="Plan Type"
                value={
                  contract.programType
                    ? contract.programType.charAt(0).toUpperCase() + contract.programType.slice(1)
                    : '—'
                }
              />
              <DetailItem
                label="Start Date"
                value={new Date(contract.startDate).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              />
              <DetailItem
                label="End Date"
                value={new Date(contract.endDate).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              />
              <DetailItem label="Currency" value={contract.currency} />
              <DetailItem
                label="Status"
                value={<Badge variant={status.variant}>{status.label}</Badge>}
              />
              {displayDesc && (
                <DetailItem
                  label="Description"
                  value={displayDesc}
                  className="sm:col-span-2 lg:col-span-4"
                />
              )}
            </div>
          </div>

          {/* Rate */}
          <div>
            <SectionHeader>Rate</SectionHeader>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-4">
              <DetailItem label="Rate Type" value={formatRateType(contract.rateType)} />
              {contract.rate !== null && (
                <DetailItem
                  label="Rate Amount"
                  value={`${contract.currency} ${Number(contract.rate).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                />
              )}
            </div>
            {/* Tiered rate table */}
            {tieredRates && (
              <div className="mt-4 overflow-hidden rounded-xl border-2 border-secondary-100">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/60 px-4 py-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-secondary-500">
                    Tiered Rates —{' '}
                    {tieredRates.tierBasis === 'utilization'
                      ? 'By Utilization'
                      : `By Headcount · ${tieredRates.headcountRateMode === 'fixed' ? 'Fixed Rate/mo' : 'PEPM'}`}
                  </p>
                </div>
                <div className="divide-y divide-secondary-100 bg-white">
                  {tieredRates.tiers?.map((tier, idx) => (
                    <div
                      key={tier.id ?? idx}
                      className="flex flex-wrap items-center gap-6 px-4 py-2.5 text-sm"
                    >
                      <span className="text-secondary-500">
                        {tier.rangeFrom || '0'} – {tier.rangeTo || 'above'}
                        {tieredRates.tierBasis === 'utilization' ? '%' : ' pax'}
                      </span>
                      <span className="font-semibold text-secondary-900">
                        {tieredRates.tierBasis === 'headcount' &&
                        tieredRates.headcountRateMode === 'fixed'
                          ? `₱ ${tier.fixedRate || '—'} / mo`
                          : `₱ ${tier.pepmRate || '—'} / pax / mo`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Plan Coverage */}
          <div>
            <SectionHeader>Plan Coverage</SectionHeader>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-secondary-200 bg-white px-3 py-2 text-sm font-medium text-secondary-700">
                <svg
                  className="h-4 w-4 text-success-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                Employees
              </span>
              {contract.dependentsIncluded && (
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-secondary-200 bg-white px-3 py-2 text-sm font-medium text-secondary-700">
                  <svg
                    className="h-4 w-4 text-success-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Dependents
                </span>
              )}
              {(contract.postEmploymentDays ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-secondary-200 bg-white px-3 py-2 text-sm font-medium text-secondary-700">
                  <svg
                    className="h-4 w-4 text-success-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Separated Employees ({contract.postEmploymentDays}d)
                </span>
              )}
            </div>
          </div>

          {/* Billing */}
          <div>
            <SectionHeader>Billing &amp; Scheduling</SectionHeader>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-4">
              <DetailItem
                label="Billing Frequency"
                value={formatBillingFrequency(contract.billingFrequency)}
              />
              <DetailItem
                label="Billing Timing"
                value={formatBillingTiming(contract.billingTiming)}
              />
              <DetailItem
                label="Post-Employment Sessions"
                value={
                  contract.postEmploymentSessionsAllowed !== null &&
                  contract.postEmploymentSessionsAllowed !== undefined
                    ? contract.postEmploymentSessionsAllowed
                    : null
                }
              />
              <DetailItem
                label="Cases Completion Window"
                value={
                  contract.casesCompletionWindowMonths !== null &&
                  contract.casesCompletionWindowMonths !== undefined
                    ? `${contract.casesCompletionWindowMonths} months`
                    : null
                }
              />
            </div>
          </div>

          {/* Mobilization Fee */}
          {contract.mobilizationFee !== null && contract.mobilizationFee !== undefined && (
            <div>
              <SectionHeader>Mobilization Fee</SectionHeader>
              <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-4">
                <DetailItem
                  label="Amount"
                  value={`${contract.currency} ${Number(contract.mobilizationFee).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                />
                {contract.mobilizationFeeNotes && (
                  <DetailItem
                    label="Notes"
                    value={contract.mobilizationFeeNotes}
                    className="sm:col-span-2"
                  />
                )}
              </div>
            </div>
          )}

          {/* Service Types */}
          {contract.serviceTypeAllocations && contract.serviceTypeAllocations.length > 0 && (
            <div>
              <SectionHeader>
                Service Types ({contract.serviceTypeAllocations.length})
              </SectionHeader>
              <div className="overflow-hidden rounded-xl border-2 border-secondary-100">
                {/* Headers */}
                <div className="hidden grid-cols-[minmax(160px,1fr)_140px_80px_120px_1fr] gap-4 border-b-2 border-secondary-100 bg-secondary-50 px-4 py-2.5 sm:grid">
                  <p className="text-xs font-semibold uppercase tracking-wide text-secondary-400">
                    Service Type
                  </p>
                  <p className="text-xs font-semibold uppercase tracking-wide text-secondary-400">
                    Modality
                  </p>
                  <p className="text-xs font-semibold uppercase tracking-wide text-secondary-400">
                    Billing
                  </p>
                  <p className="text-xs font-semibold uppercase tracking-wide text-secondary-400">
                    Sessions
                  </p>
                  <p className="text-xs font-semibold uppercase tracking-wide text-secondary-400">
                    Price / Session
                  </p>
                </div>
                <div className="divide-y divide-secondary-100 bg-white">
                  {contract.serviceTypeAllocations.map((alloc, idx) => {
                    const fmt = (n: number) =>
                      Number(n).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      });
                    // Support both new (modalities[]) and legacy (modality string) formats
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
                    const priceLabel = (() => {
                      const prices: string[] = [];
                      if (alloc.modalityPrices) {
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
                        if (
                          (alloc.modality === 'face_to_face' || alloc.modality === 'both') &&
                          alloc.faceToFacePrice !== null &&
                          alloc.faceToFacePrice !== undefined
                        )
                          prices.push(`F2F: ${contract.currency} ${fmt(alloc.faceToFacePrice)}`);
                        if (
                          (alloc.modality === 'online' || alloc.modality === 'both') &&
                          alloc.onlinePrice !== null &&
                          alloc.onlinePrice !== undefined
                        )
                          prices.push(`Online: ${contract.currency} ${fmt(alloc.onlinePrice)}`);
                      }
                      return prices.join(' · ') || '—';
                    })();
                    return (
                      <div
                        key={idx}
                        className="flex flex-col gap-2 px-4 py-3 sm:grid sm:grid-cols-[minmax(160px,1fr)_140px_80px_120px_1fr] sm:items-center sm:gap-4"
                      >
                        <p className="text-sm font-semibold text-secondary-900">
                          {getServiceCodeName(alloc.serviceCodeId)}
                        </p>
                        <span className="inline-flex w-fit items-center rounded-lg bg-secondary-100 px-2.5 py-0.5 text-xs font-medium text-secondary-600">
                          {modalityLabel}
                        </span>
                        <span
                          className={cn(
                            'inline-flex w-fit items-center rounded-lg px-2.5 py-0.5 text-xs font-semibold',
                            alloc.billingType === 'ppu'
                              ? 'bg-bronze/10 text-bronze'
                              : 'bg-primary-100 text-primary-700',
                          )}
                        >
                          {alloc.billingType === 'ppu' ? 'PPU' : 'Plan'}
                        </span>
                        <span className="text-sm text-secondary-700">{sessionLabel}</span>
                        <span className="text-sm text-secondary-500">{priceLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Compliance */}
          <div>
            <SectionHeader>Compliance &amp; Flags</SectionHeader>
            <div className="flex flex-wrap gap-3">
              {[
                {
                  active: contract.premiumAccess,
                  label: 'Premium Access',
                  sub: 'Wellbeing Screening Reports enabled',
                  color: 'primary',
                },
                {
                  active: contract.isExtension ?? false,
                  label: 'Contract Extension',
                  sub: 'Extends a prior contract',
                  color: 'moonstone',
                },
              ].map(({ active, label, sub, color }) => (
                <div
                  key={label}
                  className={cn(
                    'flex items-start gap-3 rounded-xl border-2 px-4 py-3',
                    active
                      ? color === 'warning'
                        ? 'border-warning-200 bg-warning-50'
                        : color === 'moonstone'
                          ? 'border-moonstone/30 bg-moonstone/10'
                          : 'border-primary-200 bg-primary-50'
                      : 'border-secondary-100 bg-secondary-50/50',
                  )}
                >
                  <div
                    className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full',
                      active ? 'bg-success-500' : 'bg-secondary-200',
                    )}
                  >
                    <svg
                      className="h-3 w-3 text-white"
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
                  </div>
                  <div>
                    <p
                      className={cn(
                        'text-sm font-semibold',
                        active ? 'text-secondary-900' : 'text-secondary-400',
                      )}
                    >
                      {label}
                    </p>
                    {sub && active && <p className="mt-0.5 text-xs text-secondary-500">{sub}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Meta */}
          <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50/40 px-4 py-3">
            <div className="flex flex-wrap gap-x-8 gap-y-1 text-xs text-secondary-400">
              <span>Created {new Date(contract.createdAt).toLocaleString()}</span>
              <span>Last updated {new Date(contract.updatedAt).toLocaleString()}</span>
              <span className="font-mono">ID: {contract.id}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Footer actions ── */}
      <div className="flex justify-start">
        <Button variant="outline" asChild>
          <Link href={`/dashboard/accounts/${accountId}/contracts`}>
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Contracts
          </Link>
        </Button>
      </div>
    </div>
  );
}
