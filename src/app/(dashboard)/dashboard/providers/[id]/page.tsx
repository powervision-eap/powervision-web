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
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { providersService, Provider, sessionsService, Session } from '@/lib/services';
import type { ProviderAvailability } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useReferenceLabels, useModulePermissions } from '@/hooks';
import { ProviderProfile } from '@/components/providers';

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  inactive: { label: 'Inactive', variant: 'secondary' as const },
};

type TabType = 'overview' | 'schedule' | 'availability' | 'cases' | 'performance';

export default function ProviderDetailPage() {
  const params = useParams();
  const providerId = params.id as string;
  // TC-7.2: Gate action buttons by granular module permissions
  const { canUpdate } = useModulePermissions('provider_portal');
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [provider, setProvider] = useState<Provider | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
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

        // Also fetch provider sessions + availability in parallel
        const [sessionsRes, availRes] = await Promise.allSettled([
          sessionsService.getByProvider(providerId, { limit: 10 }),
          providersService.getAvailabilities(providerId),
        ]);
        if (!cancelled) {
          if (sessionsRes.status === 'fulfilled') setSessions(sessionsRes.value.data.data);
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

  // resolveSpecialization used in PageHeader description
  const { resolve: resolveSpecialization } = useReferenceLabels('specialization');

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'schedule', label: 'Schedule' },
    { id: 'availability', label: 'Working Hours' },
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
            {canUpdate && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/dashboard/providers/${providerId}/edit`}>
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
                  Edit Provider
                </Link>
              </Button>
            )}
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

      {/* ── Overview Tab — delegates entirely to shared ProviderProfile ────── */}
      {activeTab === 'overview' && (
        <ProviderProfile mode="view" provider={provider} providerId={providerId} />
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
