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
import { parseOutlookDateTime } from '@/app/(dashboard)/dashboard/calendar/calendar-transforms';
import { useToast } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';
import { useModulePermissions } from '@/hooks/usePermission';
import { sessionsService, Session, providersService, OutlookEvent } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const timeSlots = ['9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

const statusConfig = {
  confirmed: { color: 'bg-success-100 border-success-300 text-success-800' },
  pending: { color: 'bg-warning-100 border-warning-300 text-warning-800' },
  cancelled: { color: 'bg-danger-100 border-danger-300 text-danger-800' },
  outlook: { color: 'bg-blue-100 border-blue-300 text-blue-800' },
};

export default function ProviderSchedulePage() {
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(now.setDate(diff));
  });
  const { addToast } = useToast();
  const { user } = useAuthStore();
  const { canCreate } = useModulePermissions('provider_portal');

  const [sessions, setSessions] = useState<Session[]>([]);
  const [outlookEvents, setOutlookEvents] = useState<OutlookEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatWeekRange = (start: Date) => {
    const end = new Date(start);
    end.setDate(end.getDate() + 4);
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  };

  useEffect(() => {
    let cancelled = false;
    const fetchSessions = async () => {
      try {
        setIsLoading(true);
        const response = await sessionsService.list({ page: 1, limit: 50 });
        if (!cancelled) {
          setSessions(response.data.data);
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
    void fetchSessions();
    return () => {
      cancelled = true;
    };
  }, [currentWeekStart]);

  // Build a schedule map from sessions
  const scheduleMap: Record<
    string,
    {
      employee: string;
      type: string;
      status: string;
      sessionId: string;
      outlookEventId: string | null;
    }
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
          employee: session.caseId,
          type: session.type,
          status:
            session.status === 'scheduled'
              ? 'confirmed'
              : session.status === 'cancelled'
                ? 'cancelled'
                : 'pending',
          sessionId: session.id,
          outlookEventId: session.outlookEventId ?? null,
        };
      }
    }
  });

  // Overlay Outlook events on the schedule map
  outlookEvents.forEach((event) => {
    const startDate = parseOutlookDateTime(event.start.dateTime, event.start.timeZone);
    const dayIndex = startDate.getDay();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const day = dayNames[dayIndex] ?? '';
    if (weekDays.includes(day)) {
      const hour = startDate.getHours();
      const timeKey = `${hour}:00`;
      const key = `${day}-${timeKey}`;
      // Only add if no session already occupies this slot
      if (!scheduleMap[key]) {
        scheduleMap[key] = {
          employee: event.subject,
          type: 'outlook',
          status: 'outlook',
          sessionId: '',
          outlookEventId: null,
        };
      }
    }
  });

  const confirmedCount = sessions.filter((s) => s.status === 'scheduled').length;
  const pendingCount = sessions.filter((s) => s.status === 'unscheduled').length;

  const handleBlockTime = () => {
    addToast({
      type: 'info',
      title: 'Block time',
      message: 'Time blocking dialog would open here.',
    });
  };

  const handleSyncCalendar = async () => {
    if (!user?.id) {
      addToast({ type: 'error', title: 'Sync failed', message: 'No user session found.' });
      return;
    }

    setIsSyncing(true);
    try {
      // Resolve the provider record for the logged-in user
      const providerRes = await providersService.getByUser(user.id);
      const provider = providerRes.data.data;

      if (!provider?.id) {
        addToast({
          type: 'warning',
          title: 'Not a provider',
          message: 'No provider profile found for your account.',
        });
        return;
      }

      // Week range: Monday 00:00 → Friday 23:59
      const weekEnd = new Date(currentWeekStart);
      weekEnd.setDate(weekEnd.getDate() + 4);
      weekEnd.setHours(23, 59, 59, 999);

      const calendarRes = await providersService.getCalendar(provider.id, {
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

  const handleSlotClick = (day: string, time: string, hasAppointment: boolean) => {
    if (hasAppointment) {
      addToast({
        type: 'info',
        title: 'View appointment',
        message: `Opening details for ${day} at ${time}...`,
      });
    } else {
      addToast({
        type: 'info',
        title: 'Book slot',
        message: `Booking dialog for ${day} at ${time} would open here.`,
      });
    }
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
        title="My Schedule"
        description="View and manage your appointments"
        breadcrumbs={[{ label: 'Providers', href: '/dashboard/providers' }, { label: 'Schedule' }]}
        actions={
          <div className="flex gap-3">
            {canCreate && (
              <Button variant="outline" size="sm" onClick={handleBlockTime}>
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                Block Time
              </Button>
            )}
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
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              Sync Calendar
            </Button>
          </div>
        }
      />

      {/* Week Navigation */}
      <Card>
        <CardContent className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={handlePreviousWeek}>
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Previous Week
          </Button>
          <p className="font-medium text-secondary-900">{formatWeekRange(currentWeekStart)}</p>
          <Button variant="ghost" size="sm" onClick={handleNextWeek}>
            Next Week
            <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Button>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">This Week</p>
          <p className="text-2xl font-bold text-secondary-900">{sessions.length} sessions</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Scheduled</p>
          <p className="text-2xl font-bold text-success-600">{confirmedCount}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Unscheduled</p>
          <p className="text-2xl font-bold text-warning-600">{pendingCount}</p>
        </Card>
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
          <CardTitle>Weekly Schedule</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[600px]">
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
                    return (
                      <td key={`${day}-${time}`} className="px-2 py-2">
                        {slot ? (
                          <button
                            onClick={() => handleSlotClick(day, time, true)}
                            className={cn(
                              'w-full rounded-xl border-2 p-2 text-left text-xs transition-all duration-200 hover:shadow-md',
                              statusConfig[slot.status as keyof typeof statusConfig]?.color ??
                                statusConfig.pending.color,
                            )}
                          >
                            <p className="truncate font-medium">{slot.employee}</p>
                            <p className="text-xs opacity-75">{slot.type}</p>
                            {slot.outlookEventId && (
                              <Badge variant="success" size="sm" className="mt-1">
                                📅 Synced
                              </Badge>
                            )}
                          </button>
                        ) : (
                          <button
                            onClick={() => handleSlotClick(day, time, false)}
                            className="w-full rounded-xl border-2 border-dashed border-secondary-200 p-2 text-xs text-secondary-400 transition-all duration-200 hover:border-primary-300 hover:text-primary-500"
                          >
                            Available
                          </button>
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
        <div className="flex items-center gap-2">
          <div className="border-success-300 h-4 w-4 rounded border-2 bg-success-100" />
          <span className="text-secondary-600">Confirmed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="border-warning-300 h-4 w-4 rounded border-2 bg-warning-100" />
          <span className="text-secondary-600">Pending</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="border-danger-300 h-4 w-4 rounded border-2 bg-danger-100" />
          <span className="text-secondary-600">Cancelled</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded border-2 border-dashed border-secondary-200" />
          <span className="text-secondary-600">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded border-2 border-blue-300 bg-blue-100" />
          <span className="text-secondary-600">Outlook Event</span>
        </div>
      </div>
    </div>
  );
}
