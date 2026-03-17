'use client';

import { useState, useEffect } from 'react';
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
import { sessionsService, Session, providersService, Provider } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useReferenceLabels, formatRefValue } from '@/hooks';

export default function SchedulingAssignPage() {
  const { addToast } = useToast();
  const { resolve: resolveSpecialization } = useReferenceLabels('specialization');
  const { resolve: resolveLanguage } = useReferenceLabels('language');
  const { resolve: resolveDialect } = useReferenceLabels('dialect');
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [unscheduledSessions, setUnscheduledSessions] = useState<Session[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [sessionsRes, providersRes] = await Promise.all([
          sessionsService.getUnscheduled({ page: 1, limit: 20 }),
          providersService.getActive({ page: 1, limit: 50 }),
        ]);
        if (!cancelled) {
          setUnscheduledSessions(sessionsRes.data.data);
          setProviders(providersRes.data.data);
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
  }, []);

  const handleAssign = async () => {
    if (!selectedSession || !selectedProvider || !selectedDate || !selectedTime) return;
    setIsSubmitting(true);

    try {
      await sessionsService.assign(selectedSession, {
        providerId: selectedProvider,
        scheduledDate: selectedDate,
        scheduledTime: selectedTime,
      });

      addToast({
        type: 'success',
        title: 'Session assigned',
        message: 'The session has been assigned to the provider.',
      });

      // Remove assigned session from list
      setUnscheduledSessions((prev) => prev.filter((s) => s.id !== selectedSession));
      setSelectedSession(null);
      setSelectedProvider(null);
      setSelectedDate('');
      setSelectedTime('');
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Assignment failed',
        message: getErrorMessage(err),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedSessionData = unscheduledSessions.find((s) => s.id === selectedSession);
  const selectedProviderData = providers.find((p) => p.id === selectedProvider);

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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assign Cases"
        description="Match unassigned sessions with available providers"
        breadcrumbs={[{ label: 'Scheduling', href: '/dashboard/scheduling' }, { label: 'Assign' }]}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Unassigned Sessions</p>
          <p className="text-2xl font-bold text-warning-600">{unscheduledSessions.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Available Providers</p>
          <p className="text-2xl font-bold text-success-600">{providers.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Capacity</p>
          <p className="text-2xl font-bold text-primary-600">
            {providers.reduce((acc, p) => acc + (p.maxCaseload - (p.activeCaseload ?? 0)), 0)}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Avg Load</p>
          <p className="text-2xl font-bold text-secondary-900">
            {providers.length > 0
              ? Math.round(
                  providers.reduce(
                    (acc, p) => acc + ((p.activeCaseload ?? 0) / p.maxCaseload) * 100,
                    0,
                  ) / providers.length,
                )
              : 0}
            %
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Unassigned Sessions */}
        <Card>
          <CardHeader>
            <CardTitle>1. Select Session</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {unscheduledSessions.length > 0 ? (
              <div className="divide-y divide-secondary-100">
                {unscheduledSessions.map((session) => (
                  <button
                    key={session.id}
                    onClick={() => {
                      setSelectedSession(session.id);
                      setSelectedProvider(null);
                      setSelectedDate('');
                      setSelectedTime('');
                    }}
                    className={cn(
                      'w-full p-4 text-left transition-all duration-200',
                      selectedSession === session.id
                        ? 'border-l-4 border-l-primary-500 bg-primary-50'
                        : 'hover:bg-secondary-50',
                    )}
                  >
                    <div className="mb-1 flex items-center gap-2">
                      <span className="font-mono text-sm text-secondary-500">
                        #{session.sessionNumber}
                      </span>
                      <Badge variant="warning">Unscheduled</Badge>
                    </div>
                    <p className="font-medium text-secondary-900">Case: {session.caseId}</p>
                    <p className="text-sm text-secondary-500">
                      {formatRefValue(session.type ?? '')} - {formatRefValue(session.mode ?? '')}
                    </p>
                    <p className="mt-2 text-xs text-secondary-400">
                      Created: {new Date(session.createdAt).toLocaleDateString()}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-secondary-500">No unassigned sessions</div>
            )}
          </CardContent>
        </Card>

        {/* Provider Selection */}
        <Card>
          <CardHeader>
            <CardTitle>2. Select Provider</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {!selectedSession ? (
              <div className="p-6 text-center text-secondary-500">Select a session first</div>
            ) : (
              <div className="divide-y divide-secondary-100">
                {providers.map((provider) => {
                  const loadPercentage =
                    ((provider.activeCaseload ?? 0) / provider.maxCaseload) * 100;
                  return (
                    <button
                      key={provider.id}
                      onClick={() => {
                        setSelectedProvider(provider.id);
                        setSelectedDate('');
                        setSelectedTime('');
                      }}
                      className={cn(
                        'w-full p-4 text-left transition-all duration-200',
                        selectedProvider === provider.id
                          ? 'border-l-4 border-l-primary-500 bg-primary-50'
                          : 'hover:bg-secondary-50',
                      )}
                    >
                      <p className="font-medium text-secondary-900">{provider.licenseNumber}</p>
                      <p className="text-sm text-secondary-500">
                        {(provider.specializations ?? []).map(resolveSpecialization).join(', ') ||
                          'General'}
                      </p>
                      <p className="mt-1 text-xs text-secondary-400">
                        {provider.location ?? 'No location'}
                      </p>
                      <div className="mt-2">
                        <div className="mb-1 flex justify-between text-xs text-secondary-500">
                          <span>Case Load</span>
                          <span>
                            {provider.activeCaseload ?? 0}/{provider.maxCaseload}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-secondary-100">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              loadPercentage >= 90
                                ? 'bg-danger-500'
                                : loadPercentage >= 70
                                  ? 'bg-warning-500'
                                  : 'bg-success-500',
                            )}
                            style={{ width: `${loadPercentage}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Date & Time Selection */}
        <Card>
          <CardHeader>
            <CardTitle>3. Select Date & Time</CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedProvider ? (
              <div className="py-6 text-center text-secondary-500">Select a provider first</div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-secondary-700">Date</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-secondary-700">Time</label>
                  <input
                    type="time"
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  />
                </div>
                {selectedProviderData && (
                  <div className="rounded-xl bg-secondary-50 p-4">
                    <p className="mb-2 text-sm font-medium text-secondary-700">Provider Info</p>
                    <p className="text-sm text-secondary-600">
                      Languages:{' '}
                      {(selectedProviderData.languages ?? []).length > 0
                        ? (selectedProviderData.languages ?? []).map(resolveLanguage).join(', ')
                        : 'N/A'}
                    </p>
                    <p className="text-sm text-secondary-600">
                      Dialects:{' '}
                      {(selectedProviderData.dialects ?? []).length > 0
                        ? (selectedProviderData.dialects ?? []).map(resolveDialect).join(', ')
                        : 'N/A'}
                    </p>
                    <p className="text-sm text-secondary-600">
                      Modes: {(selectedProviderData.sessionModes ?? []).join(', ') || 'N/A'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Assignment Summary */}
      {selectedSession && selectedProvider && selectedDate && selectedTime && (
        <Card className="border-success-200 bg-success-50">
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-secondary-900">Ready to Assign</p>
                <p className="text-sm text-secondary-600">
                  Session #{selectedSessionData?.sessionNumber} (Case: {selectedSessionData?.caseId}
                  ) {' -> '}
                  {selectedProviderData?.licenseNumber} on {selectedDate} at {selectedTime}
                </p>
              </div>
              <Button onClick={handleAssign} disabled={isSubmitting}>
                {isSubmitting ? 'Assigning...' : 'Confirm Assignment'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex justify-start">
        <Button variant="outline" asChild>
          <Link href="/dashboard/scheduling">Back to Scheduling</Link>
        </Button>
      </div>
    </div>
  );
}
