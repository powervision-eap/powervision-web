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

export default function SchedulingAssignPage() {
  const { addToast } = useToast();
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
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [sessionsRes, providersRes] = await Promise.all([
          sessionsService.getUnscheduled({ page: 1, limit: 20 }),
          providersService.getActive({ page: 1, limit: 50 }),
        ]);
        setUnscheduledSessions(sessionsRes.data.data);
        setProviders(providersRes.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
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
      setUnscheduledSessions(prev => prev.filter(s => s.id !== selectedSession));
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

  const selectedSessionData = unscheduledSessions.find(s => s.id === selectedSession);
  const selectedProviderData = providers.find(p => p.id === selectedProvider);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-secondary-200 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-secondary-100 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-96 bg-secondary-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-danger-600 mb-4">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assign Cases"
        description="Match unassigned sessions with available providers"
        breadcrumbs={[
          { label: 'Scheduling', href: '/dashboard/scheduling' },
          { label: 'Assign' },
        ]}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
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
            {providers.reduce((acc, p) => acc + (p.maxCaseload - p.activeCaseload), 0)}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Avg Load</p>
          <p className="text-2xl font-bold text-secondary-900">
            {providers.length > 0 ? Math.round(providers.reduce((acc, p) => acc + (p.activeCaseload / p.maxCaseload) * 100, 0) / providers.length) : 0}%
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Unassigned Sessions */}
        <Card>
          <CardHeader>
            <CardTitle>1. Select Session</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {unscheduledSessions.length > 0 ? (
              <div className="divide-y divide-secondary-100">
                {unscheduledSessions.map(session => (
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
                        ? 'bg-primary-50 border-l-4 border-l-primary-500'
                        : 'hover:bg-secondary-50'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm text-secondary-500">#{session.sessionNumber}</span>
                      <Badge variant="warning">Unscheduled</Badge>
                    </div>
                    <p className="font-medium text-secondary-900">Case: {session.caseId}</p>
                    <p className="text-sm text-secondary-500">{session.type} - {session.mode}</p>
                    <p className="text-xs text-secondary-400 mt-2">
                      Created: {new Date(session.createdAt).toLocaleDateString()}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-secondary-500">
                No unassigned sessions
              </div>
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
              <div className="p-6 text-center text-secondary-500">
                Select a session first
              </div>
            ) : (
              <div className="divide-y divide-secondary-100">
                {providers.map(provider => {
                  const loadPercentage = (provider.activeCaseload / provider.maxCaseload) * 100;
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
                          ? 'bg-primary-50 border-l-4 border-l-primary-500'
                          : 'hover:bg-secondary-50'
                      )}
                    >
                      <p className="font-medium text-secondary-900">{provider.licenseNumber}</p>
                      <p className="text-sm text-secondary-500">{provider.specializations.join(', ') || 'General'}</p>
                      <p className="text-xs text-secondary-400 mt-1">{provider.location ?? 'No location'}</p>
                      <div className="mt-2">
                        <div className="flex justify-between text-xs text-secondary-500 mb-1">
                          <span>Case Load</span>
                          <span>{provider.activeCaseload}/{provider.maxCaseload}</span>
                        </div>
                        <div className="h-1.5 bg-secondary-100 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              loadPercentage >= 90 ? 'bg-danger-500' : loadPercentage >= 70 ? 'bg-warning-500' : 'bg-success-500'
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
              <div className="text-center text-secondary-500 py-6">
                Select a provider first
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">Time</label>
                  <input
                    type="time"
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
                  />
                </div>
                {selectedProviderData && (
                  <div className="p-4 bg-secondary-50 rounded-xl">
                    <p className="text-sm font-medium text-secondary-700 mb-2">Provider Info</p>
                    <p className="text-sm text-secondary-600">Languages: {selectedProviderData.languages.join(', ') || 'N/A'}</p>
                    <p className="text-sm text-secondary-600">Modes: {selectedProviderData.sessionModes.join(', ') || 'N/A'}</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Assignment Summary */}
      {selectedSession && selectedProvider && selectedDate && selectedTime && (
        <Card className="bg-success-50 border-success-200">
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-secondary-900">Ready to Assign</p>
                <p className="text-sm text-secondary-600">
                  Session #{selectedSessionData?.sessionNumber} (Case: {selectedSessionData?.caseId}) {' -> '}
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
