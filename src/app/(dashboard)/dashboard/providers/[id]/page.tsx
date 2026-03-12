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
import { getErrorMessage } from '@/lib/api';

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  inactive: { label: 'Inactive', variant: 'secondary' as const },
};

type TabType = 'overview' | 'schedule' | 'cases' | 'performance';

export default function ProviderDetailPage() {
  const params = useParams();
  const providerId = params.id as string;

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [provider, setProvider] = useState<Provider | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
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

        // Also fetch provider sessions
        try {
          const sessionsResponse = await sessionsService.getByProvider(providerId, { limit: 10 });
          if (!cancelled) {
            setSessions(sessionsResponse.data.data);
          }
        } catch {
          // Sessions may not be available yet, that's okay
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
    void fetchProvider();
    return () => {
      cancelled = true;
    };
  }, [providerId]);

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'schedule', label: 'Schedule' },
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
        title={provider.licenseNumber ?? ''}
        description={(provider.specializations ?? []).join(', ') || 'No specializations'}
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: provider.licenseNumber ?? '' },
        ]}
        actions={
          <div className="flex gap-3">
            <Button variant="outline" size="sm">
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
              Edit Provider
            </Button>
            <Button size="sm" asChild>
              <Link href="/dashboard/scheduling/new">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Schedule Session
              </Link>
            </Button>
          </div>
        }
      />

      {/* Status Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={status.variant}>{status.label}</Badge>
        <span className="text-sm text-secondary-500">ID: {provider.id}</span>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active Caseload</p>
          <p className="text-2xl font-bold text-secondary-900">{provider.activeCaseload}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Max Caseload</p>
          <p className="text-2xl font-bold text-primary-600">{provider.maxCaseload}</p>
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
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Provider Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Provider Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">License Number</p>
                  <p className="font-medium text-secondary-900">{provider.licenseNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Location</p>
                  <p className="text-secondary-900">{provider.location ?? 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Bio</p>
                  <p className="text-secondary-900">{provider.bio ?? 'No bio provided'}</p>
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

          {/* Specialties & Languages */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Specialties & Languages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-sm text-secondary-500">Specialties</p>
                  <div className="flex flex-wrap gap-2">
                    {(provider.specializations ?? []).length > 0 ? (
                      (provider.specializations ?? []).map((specialty) => (
                        <Badge key={specialty} variant="secondary">
                          {specialty}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-secondary-400">No specializations listed</p>
                    )}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm text-secondary-500">Languages</p>
                  <div className="flex flex-wrap gap-2">
                    {provider.languages.length > 0 ? (
                      provider.languages.map((language) => (
                        <Badge key={language} variant="info">
                          {language}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-secondary-400">No languages listed</p>
                    )}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm text-secondary-500">Session Modes</p>
                  <div className="flex flex-wrap gap-2">
                    {provider.sessionModes.length > 0 ? (
                      provider.sessionModes.map((mode) => (
                        <Badge key={mode} variant="secondary">
                          {mode}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-secondary-400">No session modes listed</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Caseload */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Caseload</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Active Cases</p>
                  <p className="font-medium text-secondary-900">{provider.activeCaseload}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Max Caseload</p>
                  <p className="text-secondary-900">{provider.maxCaseload}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Capacity Used</p>
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary-100">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          provider.activeCaseload / provider.maxCaseload >= 0.9
                            ? 'bg-danger-500'
                            : provider.activeCaseload / provider.maxCaseload >= 0.7
                              ? 'bg-warning-500'
                              : 'bg-success-500',
                        )}
                        style={{
                          width: `${Math.min((provider.activeCaseload / provider.maxCaseload) * 100, 100)}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium text-secondary-900">
                      {Math.round((provider.activeCaseload / provider.maxCaseload) * 100)}%
                    </span>
                  </div>
                </div>
              </div>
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
              <Button size="sm" asChild>
                <Link href="/dashboard/scheduling/new">Schedule New</Link>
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
                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="text-sm text-secondary-500">Caseload Utilization</span>
                    <span className="text-sm font-medium text-secondary-900">
                      {Math.round((provider.activeCaseload / provider.maxCaseload) * 100)}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary-100">
                    <div
                      className="h-full rounded-full bg-success-500"
                      style={{
                        width: `${(provider.activeCaseload / provider.maxCaseload) * 100}%`,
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
                  <p className="text-2xl font-bold text-secondary-900">{provider.activeCaseload}</p>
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
