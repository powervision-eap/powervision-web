'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui';
import { formatMobile, e164ToLocal } from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  providersService,
  Provider,
  sessionsService,
  Session,
  accountsService,
} from '@/lib/services';
import type { ServiceAssignment, ProviderAvailability } from '@/lib/services';
import type { Account } from '@/lib/services/accounts';
import { serviceCodesService } from '@/lib/services/service-codes';
import { getErrorMessage } from '@/lib/api';
import { useReferenceLabels } from '@/hooks';

/** Resolves service code IDs → names for display in the provider detail view */
function ServiceTypeNames({ ids }: { ids: string[] }) {
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    if (ids.length === 0) {
      setNames([]);
      return;
    }
    serviceCodesService
      .list({ limit: 100 })
      .then((res) => {
        const map = new Map(res.data.data.map((sc) => [sc.id, sc.name]));
        setNames(ids.map((id) => map.get(id) ?? id));
      })
      .catch(() => setNames(ids));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(',')]);

  if (ids.length === 0)
    return <p className="text-sm text-secondary-400">No service types listed</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {names.map((name, i) => (
        <Badge key={ids[i]} variant="info">
          {name}
        </Badge>
      ))}
    </div>
  );
}

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  inactive: { label: 'Inactive', variant: 'secondary' as const },
};

const providerStatusLabel: Record<string, string> = {
  active: 'Active',
  inactive: 'Inactive',
  onboarding: 'Onboarding',
  probationary: 'Probationary',
  on_leave: 'On Leave',
  suspended: 'Suspended',
  do_not_assign: 'Do Not Assign',
  terminated: 'Terminated',
  resigned: 'Resigned',
  non_compliant: 'Non-Compliant',
  pending_renewal: 'Pending Renewal',
};

type TabType = 'overview' | 'schedule' | 'availability' | 'assignments' | 'cases' | 'performance';

export default function ProviderDetailPage() {
  const params = useParams();
  const providerId = params.id as string;

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [provider, setProvider] = useState<Provider | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [assignments, setAssignments] = useState<ServiceAssignment[]>([]);
  const [accountMap, setAccountMap] = useState<Map<string, string>>(new Map());
  const [availabilities, setAvailabilities] = useState<ProviderAvailability[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchProvider = async () => {
      try {
        setIsLoading(true);
        const response = await providersService.getById(providerId);
        if (!cancelled) {
          setProvider(response.data.data);
        }

        // Also fetch provider sessions + assignments + availability in parallel
        const [sessionsRes, assignmentsRes, accountsRes, availRes] = await Promise.allSettled([
          sessionsService.getByProvider(providerId, { limit: 10 }),
          providersService.getServiceAssignments(providerId),
          accountsService.list({ limit: 100 }),
          providersService.getAvailabilities(providerId),
        ]);
        if (!cancelled) {
          if (sessionsRes.status === 'fulfilled') setSessions(sessionsRes.value.data.data);
          if (assignmentsRes.status === 'fulfilled') setAssignments(assignmentsRes.value.data.data);
          if (accountsRes.status === 'fulfilled')
            setAccountMap(new Map(accountsRes.value.data.data.map((a: Account) => [a.id, a.name])));
          if (availRes.status === 'fulfilled') setAvailabilities(availRes.value.data.data);
        }
      } catch (err) {
        if (
          !cancelled &&
          (err as Error)?.name !== 'AbortError' &&
          (err as Error)?.name !== 'CanceledError'
        ) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };
    void fetchProvider();
    return () => {
      cancelled = true;
    };
  }, [providerId]);

  const { resolve: resolveSpecialization } = useReferenceLabels('specialization');
  const { resolve: resolveLicenseType } = useReferenceLabels('license_type');
  const { resolve: resolveProviderType } = useReferenceLabels('provider_type');
  const { resolve: resolveModality } = useReferenceLabels('modality');
  const { resolve: resolveLanguage } = useReferenceLabels('language');
  const { resolve: resolveDialect } = useReferenceLabels('dialect');

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'schedule', label: 'Schedule' },
    { id: 'availability', label: 'Working Hours' },
    { id: 'assignments', label: 'Assignments' },
    { id: 'cases', label: 'Cases' },
    { id: 'performance', label: 'Performance' },
  ];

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

  if (error || !provider) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error || 'Provider not found'}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  const status = provider.isActive ? statusConfig.active : statusConfig.inactive;
  const completedSessions = sessions.filter((s) => s.status === 'completed').length;
  const upcomingSessions = sessions.filter((s) => s.status === 'scheduled');

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${provider.firstName} ${provider.lastName}`}
        description={
          (provider.specializations ?? []).map(resolveSpecialization).join(', ') ||
          'No specializations'
        }
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: `${provider.firstName} ${provider.lastName}` },
        ]}
        actions={
          <div className="flex gap-3">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/dashboard/providers/${providerId}/edit`}>
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
                Edit Provider
              </Link>
            </Button>
            {/* Schedule Session disabled — sprint 3 */}
            <Button
              size="sm"
              disabled
              title="Scheduling from the provider profile is coming in Sprint 3"
            >
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              Schedule Session
            </Button>
          </div>
        }
      />

      {/* Status Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={status.variant}>{status.label}</Badge>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active Cases</p>
          <p className="text-2xl font-bold text-secondary-900">
            {sessions.filter((s) => s.status === 'scheduled').length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Completed Sessions</p>
          <p className="text-2xl font-bold text-secondary-900">{completedSessions}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Upcoming Sessions</p>
          <p className="text-2xl font-bold text-success-600">{upcomingSessions.length}</p>
        </Card>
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
        <div className="space-y-6">
          {/* 1. Personal Information — mirrors form section order */}
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-secondary-500">Title</p>
                  <p className="font-medium text-secondary-900">
                    {provider.title
                      ? ({ dr: 'Dr.', mr: 'Mr.', ms: 'Ms.', mrs: 'Mrs.' }[provider.title] ??
                        provider.title)
                      : '—'}
                  </p>
                </div>
                <div />
                <div>
                  <p className="text-sm text-secondary-500">First Name</p>
                  <p className="font-medium text-secondary-900">{provider.firstName}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Last Name</p>
                  <p className="font-medium text-secondary-900">{provider.lastName}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm text-secondary-500">Email</p>
                  <a
                    href={`mailto:${provider.email}`}
                    className="break-all font-medium text-primary-600 hover:underline"
                  >
                    {provider.email}
                  </a>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Personal / Mobile Phone</p>
                  {provider.phone ? (
                    <a
                      href={`tel:${provider.phone}`}
                      className="font-medium text-primary-600 hover:underline"
                    >
                      +63 {formatMobile(e164ToLocal(provider.phone))}
                    </a>
                  ) : (
                    <p className="text-secondary-400">Not provided</p>
                  )}
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Work Phone</p>
                  {provider.workPhone ? (
                    <a
                      href={`tel:${provider.workPhone}`}
                      className="font-medium text-primary-600 hover:underline"
                    >
                      +63 {formatMobile(e164ToLocal(provider.workPhone))}
                    </a>
                  ) : (
                    <p className="text-secondary-400">Not provided</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 2. Professional Information */}
          <Card>
            <CardHeader>
              <CardTitle>Professional Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-secondary-500">Provider Type</p>
                  <p className="text-secondary-900">
                    {provider.providerTypeValue
                      ? resolveProviderType(provider.providerTypeValue)
                      : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Provider Status</p>
                  <p className="text-secondary-900">
                    {providerStatusLabel[provider.providerStatus] ?? provider.providerStatus}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Personnel ID</p>
                  <p className="text-secondary-900">{provider.personnelId ?? '—'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Team</p>
                  <p className="text-secondary-900">{provider.team ?? '—'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Member Since</p>
                  <p className="text-secondary-900">
                    {new Date(provider.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 3. Licenses */}
          <Card>
            <CardHeader>
              <CardTitle>Licenses</CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                // Prefer the licenses array; fall back to the legacy single fields
                const licenseList =
                  (provider.licenses ?? []).length > 0
                    ? (provider.licenses ?? [])
                    : provider.licenseNumber
                      ? [
                          {
                            licenseNumber: provider.licenseNumber,
                            licenseType: provider.licenseTypeValue ?? undefined,
                            licenseExpiration: undefined,
                          },
                        ]
                      : [];
                return licenseList.length > 0 ? (
                  <div className="space-y-4">
                    {licenseList.map((lic, i) => (
                      <div key={i} className="rounded-xl border-2 border-secondary-100 p-4">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                          License {i + 1}
                        </p>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <div>
                            <p className="text-sm text-secondary-500">License Number</p>
                            <p className="font-medium text-secondary-900">
                              {lic.licenseNumber || '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-secondary-500">License Type</p>
                            <p className="text-secondary-900">
                              {lic.licenseType ? resolveLicenseType(lic.licenseType) : '—'}
                            </p>
                          </div>
                          {lic.licenseExpiration && (
                            <div>
                              <p className="text-sm text-secondary-500">Expiration</p>
                              <p className="text-secondary-900">
                                {new Date(lic.licenseExpiration).toLocaleDateString()}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-secondary-400">No license information provided</p>
                );
              })()}
            </CardContent>
          </Card>

          {/* 4. Certifications — renumbered after Licenses */}
          <Card>
            <CardHeader>
              <CardTitle>Certifications</CardTitle>
            </CardHeader>
            <CardContent>
              {(provider.certifications ?? []).length > 0 ? (
                <div className="space-y-4">
                  {(provider.certifications ?? []).map((cert, i) => (
                    <div key={i} className="rounded-xl border-2 border-secondary-100 p-4">
                      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                        Certification {i + 1}
                      </p>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div>
                          <p className="text-sm text-secondary-500">Certification Name</p>
                          <p className="font-medium text-secondary-900">
                            {cert.certificationName || '—'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-secondary-500">Issuing Organization</p>
                          <p className="text-secondary-900">{cert.issuingOrganization || '—'}</p>
                        </div>
                        <div className="md:col-span-2">
                          <p className="text-sm text-secondary-500">Certification Number</p>
                          <p className="text-secondary-900">{cert.certificationNumber || '—'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-secondary-500">Issue Date</p>
                          <p className="text-secondary-900">
                            {/* Append T00:00:00 so the date-only string is parsed as local midnight,
                                not UTC midnight — prevents off-by-one for users west of UTC. */}
                            {cert.issueDate
                              ? new Date(cert.issueDate + 'T00:00:00').toLocaleDateString()
                              : '—'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-secondary-500">Expiry Date</p>
                          <p className="text-secondary-900">
                            {cert.expiryDate
                              ? new Date(cert.expiryDate + 'T00:00:00').toLocaleDateString()
                              : '—'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-secondary-400">No certifications provided</p>
              )}
            </CardContent>
          </Card>

          {/* 5. Educational Background */}
          <Card>
            <CardHeader>
              <CardTitle>Educational Background</CardTitle>
            </CardHeader>
            <CardContent>
              {(provider.educations ?? []).length > 0 ? (
                <div className="space-y-4">
                  {(provider.educations ?? []).map((edu, i) => (
                    <div key={i} className="rounded-xl border-2 border-secondary-100 p-4">
                      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                        Education {i + 1}
                      </p>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div>
                          <p className="text-sm text-secondary-500">Degree / Credential</p>
                          <p className="font-medium text-secondary-900">{edu.degree || '—'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-secondary-500">Institution / School</p>
                          <p className="text-secondary-900">{edu.institution || '—'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-secondary-500">Field of Study</p>
                          <p className="text-secondary-900">{edu.fieldOfStudy || '—'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-secondary-500">Year Graduated</p>
                          <p className="text-secondary-900">{edu.yearGraduated || '—'}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-secondary-400">No educational background provided</p>
              )}
            </CardContent>
          </Card>

          {/* 6. Specialties */}
          <Card>
            <CardHeader>
              <CardTitle>Specialties</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-sm text-secondary-500">Specializations</p>
                  <div className="flex flex-wrap gap-2">
                    {(provider.specializations ?? []).length > 0 ? (
                      (provider.specializations ?? []).map((s) => (
                        <Badge key={s} variant="secondary">
                          {resolveSpecialization(s)}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-secondary-400">No specializations listed</p>
                    )}
                  </div>
                </div>
                {provider.specializationNotes && (
                  <div>
                    <p className="mb-1 text-sm text-secondary-500">Specialization Notes</p>
                    <p className="text-sm text-secondary-900">{provider.specializationNotes}</p>
                  </div>
                )}
                <div>
                  <p className="mb-2 text-sm text-secondary-500">Languages</p>
                  <div className="flex flex-wrap gap-2">
                    {(provider.languages ?? []).length > 0 ? (
                      (provider.languages ?? []).map((l) => (
                        <Badge key={l} variant="info">
                          {resolveLanguage(l)}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-secondary-400">No languages listed</p>
                    )}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm text-secondary-500">Dialects</p>
                  <div className="flex flex-wrap gap-2">
                    {(provider.dialects ?? []).length > 0 ? (
                      (provider.dialects ?? []).map((d) => (
                        <Badge key={d} variant="info">
                          {resolveDialect(d)}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-secondary-400">No dialects listed</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 7. Service Types */}
          <Card>
            <CardHeader>
              <CardTitle>Service Types</CardTitle>
            </CardHeader>
            <CardContent>
              <ServiceTypeNames ids={provider.serviceTypes ?? []} />
            </CardContent>
          </Card>

          {/* 8. Location & Availability */}
          <Card>
            <CardHeader>
              <CardTitle>Location &amp; Availability</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-secondary-500">Office Address</p>
                  <p className="text-secondary-900">{provider.location ?? '—'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Start Date</p>
                  <p className="text-secondary-900">
                    {/* Append T00:00:00 so date-only strings (YYYY-MM-DD) parse as local midnight
                        rather than UTC midnight — prevents off-by-one for users west of UTC. */}
                    {provider.startDate
                      ? new Date(provider.startDate.slice(0, 10) + 'T00:00:00').toLocaleDateString()
                      : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">End Date</p>
                  <p className="text-secondary-900">
                    {provider.endDate
                      ? new Date(provider.endDate.slice(0, 10) + 'T00:00:00').toLocaleDateString()
                      : 'Ongoing'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Session Modes</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {(provider.sessionModes ?? []).length > 0 ? (
                      (provider.sessionModes ?? []).map((m) => (
                        <Badge key={m} variant="secondary">
                          {resolveModality(m)}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-secondary-400">—</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 9. Bio */}
          <Card>
            <CardHeader>
              <CardTitle>Bio</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-secondary-900">
                {provider.bio || <span className="text-secondary-400">No bio provided</span>}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Upcoming Sessions */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Upcoming Sessions</CardTitle>
              {/* Schedule New disabled — sprint 3 */}
              <Button size="sm" disabled title="Scheduling is coming in Sprint 3">
                Schedule New
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-secondary-100">
                {upcomingSessions.length > 0 ? (
                  upcomingSessions.map((session) => (
                    <div key={session.id} className="px-6 py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-secondary-900">
                            {session.scheduledDate
                              ? new Date(session.scheduledDate).toLocaleDateString()
                              : 'TBD'}{' '}
                            at {session.scheduledTime ?? 'TBD'}
                          </p>
                          <p className="text-sm text-secondary-500">Case: {session.caseId}</p>
                        </div>
                        <Badge variant="info">{session.mode}</Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-6 py-8 text-center text-secondary-500">
                    No upcoming sessions scheduled
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'cases' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Session History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {sessions.length > 0 ? (
                sessions.map((session) => (
                  <div
                    key={session.id}
                    className="px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-secondary-900">
                          Session #{session.sessionNumber}
                        </p>
                        <p className="text-sm text-secondary-500">Case: {session.caseId}</p>
                      </div>
                      <div className="text-right">
                        <Badge
                          variant={
                            session.status === 'completed'
                              ? 'success'
                              : session.status === 'scheduled'
                                ? 'info'
                                : 'secondary'
                          }
                        >
                          {session.status}
                        </Badge>
                        <p className="mt-1 text-xs text-secondary-400">
                          {session.scheduledDate
                            ? new Date(session.scheduledDate).toLocaleDateString()
                            : 'Not scheduled'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-6 py-8 text-center text-secondary-500">
                  No sessions found for this provider
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'availability' &&
        (() => {
          const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const recurringSlots = availabilities.filter((s) => s.isRecurring && !s.isBlocked);
          const blockedSlots = availabilities.filter((s) => s.isBlocked);
          const daysWithSlots = new Map(
            recurringSlots.filter((s) => s.dayOfWeek !== null).map((s) => [s.dayOfWeek!, s]),
          );
          const enabledCount = daysWithSlots.size;

          return (
            <div className="space-y-4">
              {/* Weekly Schedule */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Weekly Schedule</CardTitle>
                    <p className="mt-1 text-sm text-secondary-500">
                      {enabledCount > 0
                        ? `${enabledCount} working day${enabledCount !== 1 ? 's' : ''} configured`
                        : 'No weekly schedule configured yet.'}
                    </p>
                  </div>
                  <Button asChild>
                    <Link href={`/dashboard/providers/${providerId}/availability`}>
                      Manage Working Hours
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-secondary-100">
                    {DAY_SHORT.map((dayName, index) => {
                      const slot = daysWithSlots.get(index);
                      const isEnabled = !!slot;
                      return (
                        <div
                          key={index}
                          className={`flex items-center gap-4 px-6 py-3 ${
                            isEnabled ? 'bg-white' : 'bg-secondary-50'
                          }`}
                        >
                          <span
                            className={`w-12 text-sm font-medium ${
                              isEnabled ? 'text-secondary-900' : 'text-secondary-400'
                            }`}
                          >
                            {dayName}
                          </span>
                          {isEnabled ? (
                            <span className="text-sm text-secondary-700">
                              {slot.startTime.slice(0, 5)} — {slot.endTime.slice(0, 5)}
                              <span className="ml-2 text-xs text-secondary-400">
                                {(() => {
                                  const [sh, sm] = slot.startTime.split(':').map(Number);
                                  const [eh, em] = slot.endTime.split(':').map(Number);
                                  const mins =
                                    (eh ?? 0) * 60 + (em ?? 0) - ((sh ?? 0) * 60 + (sm ?? 0));
                                  if (mins <= 0) return '';
                                  const h = Math.floor(mins / 60);
                                  const m = mins % 60;
                                  return m > 0 ? `(${h}h ${m}m)` : `(${h}h)`;
                                })()}
                              </span>
                            </span>
                          ) : (
                            <span className="text-sm text-secondary-400">Day off</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Blocked Dates */}
              {blockedSlots.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Blocked Dates ({blockedSlots.length})</CardTitle>
                    <p className="mt-1 text-sm text-secondary-500">
                      Holidays, training days, and other unavailable dates
                    </p>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-secondary-100">
                      {blockedSlots.map((slot) => (
                        <div key={slot.id} className="flex items-center gap-3 px-6 py-3">
                          <Badge variant="warning" size="sm">
                            Blocked
                          </Badge>
                          <span className="text-sm text-secondary-700">
                            {slot.specificDate
                              ? new Date(slot.specificDate + 'T00:00:00').toLocaleDateString(
                                  'en-US',
                                  {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  },
                                )
                              : '—'}
                          </span>
                          {slot.reason && (
                            <span className="text-sm text-secondary-400">— {slot.reason}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          );
        })()}

      {activeTab === 'assignments' && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>
                  Service Assignments{assignments.length > 0 ? ` (${assignments.length})` : ''}
                </CardTitle>
                <p className="mt-1 text-sm text-secondary-500">
                  Assign {provider.firstName} to company accounts. One counselor can serve multiple
                  companies.
                </p>
              </div>
              <Button asChild>
                <Link href={`/dashboard/providers/${providerId}/assignments`}>
                  Manage Assignments
                </Link>
              </Button>
            </CardHeader>
            {assignments.length === 0 ? (
              <CardContent>
                <p className="text-sm text-secondary-400">
                  No service assignments yet. Click &quot;Manage Assignments&quot; to assign this
                  provider to company accounts.
                </p>
              </CardContent>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Account</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Primary</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignments.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="font-medium">
                        {accountMap.get(a.accountId) ?? a.accountId.slice(0, 8) + '…'}
                      </TableCell>
                      <TableCell>
                        {new Date(a.startDate + 'T00:00:00').toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {a.endDate ? new Date(a.endDate + 'T00:00:00').toLocaleDateString() : '—'}
                      </TableCell>
                      <TableCell>
                        {a.isPrimary && (
                          <Badge variant="success" size="sm">
                            Primary
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={a.isActive ? 'success' : 'secondary'} size="sm">
                          {a.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </div>
      )}

      {activeTab === 'performance' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="text-sm text-secondary-500">Session Completion Rate</span>
                    <span className="text-sm font-medium text-secondary-900">
                      {sessions.length > 0
                        ? `${Math.round((completedSessions / sessions.length) * 100)}%`
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary-100">
                    <div
                      className="h-full rounded-full bg-primary-500"
                      style={{
                        width:
                          sessions.length > 0
                            ? `${(completedSessions / sessions.length) * 100}%`
                            : '0%',
                      }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-secondary-50 p-4 text-center">
                  <p className="text-2xl font-bold text-secondary-900">{completedSessions}</p>
                  <p className="text-sm text-secondary-500">Completed</p>
                </div>
                <div className="rounded-xl bg-secondary-50 p-4 text-center">
                  <p className="text-2xl font-bold text-secondary-900">
                    {sessions.filter((s) => s.status === 'scheduled').length}
                  </p>
                  <p className="text-sm text-secondary-500">Active Cases</p>
                </div>
                <div className="rounded-xl bg-secondary-50 p-4 text-center">
                  <p className="text-2xl font-bold text-success-600">{upcomingSessions.length}</p>
                  <p className="text-sm text-secondary-500">Upcoming</p>
                </div>
                <div className="rounded-xl bg-secondary-50 p-4 text-center">
                  <p className="text-2xl font-bold text-secondary-900">
                    {sessions.filter((s) => s.status === 'no_show').length}
                  </p>
                  <p className="text-sm text-secondary-500">No Shows</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
