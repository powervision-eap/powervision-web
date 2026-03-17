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
  TextLink,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';
import {
  accountsService,
  Account,
  Contract,
  AccountPoc,
  serviceCodesService,
  ServiceCode,
} from '@/lib/services';
import { casesService, Case } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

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

type TabType = 'overview' | 'employees' | 'cases' | 'contacts' | 'billing' | 'reports';

export default function AccountDetailPage() {
  const params = useParams();
  const accountId = params.id as string;
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [account, setAccount] = useState<Account | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [pocs, setPocs] = useState<AccountPoc[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const handleExport = () => {
    addToast({
      type: 'info',
      title: 'Coming soon',
      message: 'Employee export is not yet available. This feature is planned for a future sprint.',
    });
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
  const primaryPoc = pocs.length > 0 ? pocs[0] : null;

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'employees', label: 'Employees' },
    { id: 'cases', label: 'Cases' },
    { id: 'contacts', label: 'Contacts' },
    { id: 'billing', label: 'Billing' },
    { id: 'reports', label: 'Reports' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={account.name}
        description={`${account.industry || 'N/A'} - ${contractedHeadcount} employees`}
        breadcrumbs={[{ label: 'Accounts', href: '/dashboard/accounts' }, { label: account.name }]}
        actions={
          <div className="flex gap-3">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/dashboard/accounts/${accountId}/edit`}>
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            <Button size="sm" asChild>
              <Link href="/dashboard/employees/new">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Add Employee
              </Link>
            </Button>
          </div>
        }
      />

      {/* Status & Stats Bar */}
      <div className="flex flex-wrap items-center gap-4">
        <Badge variant={status.variant}>{status.label}</Badge>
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
                <div>
                  <p className="text-sm text-secondary-500">Industry</p>
                  <p className="text-secondary-900">{account.industry || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Company Code</p>
                  <p className="font-mono text-secondary-900">{account.companyCode ?? '—'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Tax ID</p>
                  <p className="text-secondary-900">{account.tin || 'N/A'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Primary Contact */}
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <CardTitle className="text-base leading-snug">Primary Contact (HR)</CardTitle>
              {pocs.length > 0 && (
                <TextLink
                  href={`/dashboard/accounts/${accountId}/pocs`}
                  variant="arrow"
                  className="mt-0.5 shrink-0 text-xs"
                >
                  View All ({pocs.length})
                </TextLink>
              )}
            </CardHeader>
            <CardContent>
              {primaryPoc ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-secondary-500">Name</p>
                    <p className="font-medium text-secondary-900">
                      {primaryPoc.firstName} {primaryPoc.lastName}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500">Designation</p>
                    <p className="text-secondary-900">{primaryPoc.designation || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500">Email</p>
                    <p className="break-all text-secondary-900">{primaryPoc.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500">Phone</p>
                    <p className="text-secondary-900">{primaryPoc.phone || 'N/A'}</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 py-4">
                  <p className="text-secondary-500">No POC assigned</p>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/dashboard/accounts/${accountId}/pocs`}>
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
                      Add POC
                    </Link>
                  </Button>
                </div>
              )}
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
                  <p className="text-sm text-secondary-500">VAT Status</p>
                  <p className="text-secondary-900">{account.vatStatus || 'N/A'}</p>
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
                  <p className="text-sm text-secondary-500">Primary Office</p>
                  <p className="text-secondary-900">{account.primaryOffice || 'N/A'}</p>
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

          {/* Billing Address */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Billing Address</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Billing Same as Mailing</p>
                  <Badge variant={account.billingSameAsMailing ? 'success' : 'secondary'}>
                    {account.billingSameAsMailing ? 'Yes' : 'No'}
                  </Badge>
                </div>
                {!account.billingSameAsMailing && (
                  <>
                    <div>
                      <p className="text-sm text-secondary-500">Billing Address</p>
                      <p className="text-secondary-900">{account.billingAddress || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-secondary-500">Billing City</p>
                      <p className="text-secondary-900">{account.billingCity || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-secondary-500">Billing State</p>
                      <p className="text-secondary-900">{account.billingState || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-secondary-500">Billing ZIP Code</p>
                      <p className="text-secondary-900">{account.billingZipCode || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-secondary-500">Billing Country</p>
                      <p className="text-secondary-900">{account.billingCountry || 'N/A'}</p>
                    </div>
                  </>
                )}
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
                <div>
                  <p className="text-sm text-secondary-500">Parent Account ID</p>
                  {account.parentAccountId ? (
                    <TextLink
                      href={`/dashboard/accounts/${account.parentAccountId}`}
                      className="inline-flex items-center gap-1 font-mono text-xs"
                    >
                      {account.parentAccountId}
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

          {/* Active Contract */}
          {activeContract && (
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
                      <span className="rounded-md bg-secondary-100 px-1.5 py-0.5 text-xs font-medium text-secondary-700">
                        Employees
                      </span>
                      {activeContract.dependentsIncluded && (
                        <span className="rounded-md bg-secondary-100 px-1.5 py-0.5 text-xs font-medium text-secondary-700">
                          Dependents
                        </span>
                      )}
                      {(activeContract.postEmploymentDays ?? 0) > 0 && (
                        <span className="rounded-md bg-secondary-100 px-1.5 py-0.5 text-xs font-medium text-secondary-700">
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
                          const modalityLabel =
                            alloc.modality === 'both'
                              ? 'F2F + Online'
                              : alloc.modality === 'face_to_face'
                                ? 'Face-to-Face'
                                : 'Online';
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
            <CardTitle className="text-base">Employees ({contractedHeadcount})</CardTitle>
            <div className="flex gap-3">
              <Button variant="outline" size="sm" onClick={handleExport}>
                Export
              </Button>
              <Button size="sm" asChild>
                <Link href="/dashboard/employees/new">Add Employee</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <p className="py-8 text-center text-secondary-500">
              Employee list would be displayed here with search and filtering capabilities.
            </p>
          </CardContent>
        </Card>
      )}

      {activeTab === 'cases' && (
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <CardTitle className="text-base">All Cases</CardTitle>
            <Button size="sm" asChild>
              <Link href="/dashboard/cases/new">Create Case</Link>
            </Button>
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
                        {poc.designation || 'No designation'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-secondary-900">{poc.email}</p>
                      <p className="text-sm text-secondary-500">{poc.phone || 'No phone'}</p>
                    </div>
                    <Badge variant={poc.isActive ? 'success' : 'secondary'}>
                      {poc.isActive ? 'Active' : 'Inactive'}
                    </Badge>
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
            <CardHeader>
              <CardTitle className="text-base">Billing Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Company</p>
                  <p className="font-medium text-secondary-900">{account.name}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">TIN</p>
                  <p className="text-secondary-900">{account.tin || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">VAT Status</p>
                  <p className="text-secondary-900">{account.vatStatus || 'N/A'}</p>
                </div>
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
    </div>
  );
}
