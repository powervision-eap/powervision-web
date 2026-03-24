'use client';

import { useState, useEffect } from 'react';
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
import { useToast } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';
import { sessionsService, Session, usersService, OutlookEvent } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const timeSlots = [
  '8:00',
  '9:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
];

const statusConfig = {
  confirmed: { color: 'bg-success-100 border-success-300 text-success-800', label: 'Scheduled' },
  pending: { color: 'bg-warning-100 border-warning-300 text-warning-800', label: 'Pending' },
  cancelled: { color: 'bg-danger-100 border-danger-300 text-danger-800', label: 'Cancelled' },
  outlook: { color: 'bg-blue-100 border-blue-300 text-blue-800', label: 'Outlook' },
};

export default function CalendarPage() {
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(now.setDate(diff));
  });
  const { addToast } = useToast();
  const { user } = useAuthStore();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [outlookEvents, setOutlookEvents] = useState<OutlookEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-set to logged-in user if they have an org email
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [isResolved, setIsResolved] = useState(false);

  const isOrgEmail = user?.email?.endsWith('@powervisioneap.com') ?? false;

  const formatWeekRange = (start: Date) => {
    const end = new Date(start);
    end.setDate(end.getDate() + 4);
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  };

  // Auto-set to logged-in user if they have an org email
  useEffect(() => {
    if (!user?.id) return;
    if (isOrgEmail) {
      setSelectedUserId(user.id);
    }
    setIsResolved(true);
  }, [user?.id, isOrgEmail]);

  // Fetch sessions
  useEffect(() => {
    let cancelled = false;
    const fetchSessions = async () => {
      try {
        setIsLoading(true);
        const response = await sessionsService.list({ page: 1, limit: 100 });
        if (!cancelled) setSessions(response.data.data);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void fetchSessions();
    return () => {
      cancelled = true;
    };
  }, [currentWeekStart]);

  // Auto-sync Outlook events when user + week changes
  useEffect(() => {
    if (!selectedUserId || !isResolved) return;
    let cancelled = false;

    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 4);
    weekEnd.setHours(23, 59, 59, 999);

    void usersService
      .getCalendar(selectedUserId, {
        start: currentWeekStart.toISOString(),
        end: weekEnd.toISOString(),
      })
      .then((res) => {
        if (!cancelled) setOutlookEvents(res.data.data ?? []);
      })
      .catch(() => {
        if (!cancelled) setOutlookEvents([]);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedUserId, currentWeekStart, isResolved]);

  // Build schedule map
  const scheduleMap: Record<
    string,
    { label: string; sublabel: string; status: string; outlookEventId: string | null }
  > = {};

  sessions.forEach((session) => {
    if (session.scheduledDate && session.scheduledTime) {
      const date = new Date(session.scheduledDate);
      const dayIndex = date.getDay();
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const day = dayNames[dayIndex] ?? '';
      if (weekDays.includes(day)) {
        const hour = session.scheduledTime.split(':')[0] || '';
        const timeKey = `${hour}:00`;
        scheduleMap[`${day}-${timeKey}`] = {
          label: session.caseId ? `Case ${session.caseId.slice(0, 8)}…` : 'Session',
          sublabel: session.type ?? 'Session',
          status:
            session.status === 'scheduled'
              ? 'confirmed'
              : session.status === 'cancelled'
                ? 'cancelled'
                : 'pending',
          outlookEventId: session.outlookEventId ?? null,
        };
      }
    }
  });

  // Overlay Outlook events
  outlookEvents.forEach((event) => {
    const startDate = new Date(event.start.dateTime);
    const dayIndex = startDate.getDay();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const day = dayNames[dayIndex] ?? '';
    if (weekDays.includes(day)) {
      const hour = startDate.getHours();
      const timeKey = `${hour}:00`;
      const key = `${day}-${timeKey}`;
      if (!scheduleMap[key]) {
        scheduleMap[key] = {
          label: event.subject || 'Outlook Event',
          sublabel: event.isOnlineMeeting ? 'Online Meeting' : 'Event',
          status: 'outlook',
          outlookEventId: null,
        };
      }
    }
  });

  const sessionCount = sessions.length;
  const outlookCount = outlookEvents.length;
  const scheduledCount = sessions.filter((s) => s.status === 'scheduled').length;

  const handleSyncCalendar = async () => {
    if (!selectedUserId) {
      addToast({
        type: 'warning',
        title: 'No user selected',
        message: 'Select a user to sync their Outlook calendar.',
      });
      return;
    }

    setIsSyncing(true);
    try {
      const weekEnd = new Date(currentWeekStart);
      weekEnd.setDate(weekEnd.getDate() + 4);
      weekEnd.setHours(23, 59, 59, 999);

      const calendarRes = await usersService.getCalendar(selectedUserId, {
        start: currentWeekStart.toISOString(),
        end: weekEnd.toISOString(),
      });

      setOutlookEvents(calendarRes.data.data ?? []);
      addToast({
        type: 'success',
        title: 'Calendar synced',
        message: `Loaded ${(calendarRes.data.data ?? []).length} Outlook event(s) for this week.`,
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Sync failed', message: getErrorMessage(err) });
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePreviousWeek = () => {
    setCurrentWeekStart((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 7);
      return d;
    });
  };

  const handleNextWeek = () => {
    setCurrentWeekStart((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 7);
      return d;
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-secondary-100" />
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
        title="Calendar"
        description="Sessions and Outlook events at a glance"
        actions={
          isOrgEmail ? (
            <Button
              size="sm"
              onClick={() => void handleSyncCalendar()}
              isLoading={isSyncing}
              loadingText="Syncing…"
            >
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              Sync Outlook
            </Button>
          ) : undefined
        }
      />

      {!isOrgEmail && isResolved && (
        <Card>
          <CardContent>
            <p className="text-sm text-secondary-500">
              Your account does not have an <code>@powervisioneap.com</code> email. Outlook calendar
              sync requires an org-domain mailbox.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Week Navigation */}
      <Card>
        <CardContent className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={handlePreviousWeek}>
            <svg className="mr-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Previous
          </Button>
          <p className="font-medium text-secondary-900">{formatWeekRange(currentWeekStart)}</p>
          <Button variant="ghost" size="sm" onClick={handleNextWeek}>
            Next
            <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Button>
        </CardContent>
      </Card>

      {/* Stats */}
      <div
        className={cn('grid grid-cols-1 gap-4', isOrgEmail ? 'sm:grid-cols-4' : 'sm:grid-cols-3')}
      >
        <Card padding="md">
          <p className="text-sm text-secondary-500">PV Sessions</p>
          <p className="text-2xl font-bold text-secondary-900">{sessionCount}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Scheduled</p>
          <p className="text-2xl font-bold text-success-600">{scheduledCount}</p>
        </Card>
        {isOrgEmail && (
          <Card padding="md">
            <p className="text-sm text-secondary-500">Outlook Events</p>
            <p className="text-2xl font-bold text-blue-600">{outlookCount}</p>
          </Card>
        )}
        <Card padding="md">
          <p className="text-sm text-secondary-500">Available Slots</p>
          <p className="text-2xl font-bold text-primary-600">
            {weekDays.length * timeSlots.length - Object.keys(scheduleMap).length}
          </p>
        </Card>
      </div>

      {/* Calendar Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly View</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b-2 border-secondary-100">
                <th className="w-20 px-4 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                  Time
                </th>
                {weekDays.map((day) => (
                  <th
                    key={day}
                    className="px-4 py-3 text-center text-xs font-medium uppercase text-secondary-500"
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map((time) => (
                <tr key={time} className="border-b border-secondary-100">
                  <td className="px-4 py-2 text-sm font-medium text-secondary-600">{time}</td>
                  {weekDays.map((day) => {
                    const slot = scheduleMap[`${day}-${time}`];
                    const config = slot
                      ? (statusConfig[slot.status as keyof typeof statusConfig] ??
                        statusConfig.pending)
                      : null;
                    return (
                      <td key={`${day}-${time}`} className="px-2 py-2">
                        {slot ? (
                          <div
                            className={cn(
                              'rounded-xl border-2 p-2 text-xs transition-all duration-200',
                              config?.color,
                            )}
                          >
                            <p className="truncate font-medium">{slot.label}</p>
                            <p className="truncate opacity-75">{slot.sublabel}</p>
                            {slot.outlookEventId && (
                              <Badge variant="success" size="sm" className="mt-1">
                                📅 Synced
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <div className="rounded-xl border-2 border-dashed border-secondary-200 p-2 text-center text-xs text-secondary-300">
                            —
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-6 text-sm">
        {Object.entries(statusConfig).map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-2">
            <div className={cn('h-4 w-4 rounded border-2', cfg.color)} />
            <span className="text-secondary-600">{cfg.label}</span>
          </div>
        ))}
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded border-2 border-dashed border-secondary-200" />
          <span className="text-secondary-600">Available</span>
        </div>
      </div>
    </div>
  );
}
