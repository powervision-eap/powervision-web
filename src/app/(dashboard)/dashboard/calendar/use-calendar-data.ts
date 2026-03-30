'use client';

/**
 * useCalendarData — extracts all data-fetching, state, and transform logic
 * for the Calendar page. Returns ready-to-consume EventInput[] (via
 * calendar-transforms.ts) and computed stats derived from sessions + Outlook
 * events. FullCalendar drives navigation — this hook reacts via setDateRange
 * (called from FullCalendar's datesSet callback), which captures the exact
 * visible range so Outlook events are fetched for the full view (day/week/month).
 */
import { useState, useEffect, useMemo } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { EventInput } from '@fullcalendar/core';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/stores/ui-store';
import { sessionsService, usersService } from '@/lib/services';
import type { Session, OutlookEvent } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { transformSessions, transformOutlookEvents } from './calendar-transforms';

/**
 * Max sessions fetched per request. The sessions API has no date-range filter,
 * so we fetch a generous page. If the total exceeds this, a warning toast fires.
 * TODO [PV-backlog]: Add server-side date filter to avoid client-side cap.
 */
const SESSION_FETCH_LIMIT = 200;

export interface CalendarDateRange {
  start: Date;
  end: Date;
}

export interface CalendarData {
  sessions: Session[];
  outlookEvents: OutlookEvent[];
  calendarEvents: EventInput[];
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  isOrgEmail: boolean;
  isResolved: boolean;
  sessionCount: number;
  scheduledCount: number;
  outlookCount: number;
  availableSlots: number;
  dateRange: CalendarDateRange;
  setDateRange: Dispatch<SetStateAction<CalendarDateRange>>;
  handleSyncCalendar: () => Promise<void>;
}

/** Default range: today through +6 days (matches FullCalendar's initial week view). */
function buildDefaultRange(): CalendarDateRange {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

/**
 * Counts Mon–Fri business hours (10h/day) within a date range.
 * Used to compute "Available Slots" relative to the current view.
 */
function countBusinessHoursInRange(start: Date, end: Date): number {
  const HOURS_PER_BUSINESS_DAY = 10; // 08:00–18:00
  let count = 0;
  const current = new Date(start);
  current.setHours(0, 0, 0, 0);
  const endDay = new Date(end);
  endDay.setHours(0, 0, 0, 0);

  while (current < endDay) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) count += HOURS_PER_BUSINESS_DAY;
    current.setDate(current.getDate() + 1);
  }
  return count;
}

/** Counts events whose start falls within [rangeStart, rangeEnd). */
function countEventsInRange(events: EventInput[], rangeStart: Date, rangeEnd: Date): number {
  return events.filter((event) => {
    if (!event.start) return false;
    const start =
      event.start instanceof Date
        ? event.start
        : typeof event.start === 'number'
          ? new Date(event.start)
          : new Date(event.start as string);
    return start >= rangeStart && start < rangeEnd;
  }).length;
}

export function useCalendarData(): CalendarData {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [outlookEvents, setOutlookEvents] = useState<OutlookEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<CalendarDateRange>(buildDefaultRange);

  const { addToast } = useToast();
  const { user } = useAuthStore();

  const isOrgEmail = user?.email?.endsWith('@powervisioneap.com') ?? false;
  const userId = user?.id ?? '';
  const isResolved = !!userId;

  // Fetch sessions once on mount — the sessions API has no date filter,
  // so there is no need to re-fetch on every calendar navigation change.
  useEffect(() => {
    const controller = new AbortController();

    const fetchSessions = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await sessionsService.list(
          { page: 1, limit: SESSION_FETCH_LIMIT },
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setSessions(response.data.data);
          const total = response.data.meta?.total ?? 0;
          if (total > SESSION_FETCH_LIMIT) {
            addToast({
              type: 'warning',
              title: 'Session limit reached',
              message: `Showing ${SESSION_FETCH_LIMIT} of ${total} sessions. Some may not appear on the calendar.`,
            });
          }
        }
      } catch (err) {
        if (!controller.signal.aborted) setError(getErrorMessage(err));
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void fetchSessions();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- REASON: fetch once on mount; sessions API has no date filter so re-fetching on dateRange change is wasteful. addToast is stable (Zustand selector).
  }, []);

  // Auto-sync Outlook events for the full visible range (org email only).
  // Uses dateRange.end from FullCalendar so month view fetches the whole month,
  // not just 7 days.
  useEffect(() => {
    if (!userId || !isResolved || !isOrgEmail) return;

    const controller = new AbortController();

    const fetchOutlookEvents = async () => {
      try {
        const response = await usersService.getCalendar(
          userId,
          { start: dateRange.start.toISOString(), end: dateRange.end.toISOString() },
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setOutlookEvents(response.data.data ?? []);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.warn('Outlook auto-fetch failed:', (err as Error).message);
          setOutlookEvents([]);
        }
      }
    };

    void fetchOutlookEvents();
    return () => controller.abort();
  }, [userId, dateRange, isResolved, isOrgEmail]);

  const handleSyncCalendar = async (): Promise<void> => {
    if (!userId) {
      addToast({
        type: 'warning',
        title: 'No user selected',
        message: 'Select a user to sync their Outlook calendar.',
      });
      return;
    }

    setIsSyncing(true);
    try {
      const calendarRes = await usersService.getCalendar(userId, {
        start: dateRange.start.toISOString(),
        end: dateRange.end.toISOString(),
      });

      const events = calendarRes.data.data ?? [];
      setOutlookEvents(events);
      addToast({
        type: 'success',
        title: 'Calendar synced',
        message: `Loaded ${events.length} Outlook event(s) for this period.`,
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Sync failed', message: getErrorMessage(err) });
    } finally {
      setIsSyncing(false);
    }
  };

  const calendarEvents = useMemo<EventInput[]>(
    () => [...transformSessions(sessions), ...transformOutlookEvents(outlookEvents)],
    [sessions, outlookEvents],
  );

  const sessionCount = sessions.length;
  const scheduledCount = useMemo(
    () => sessions.filter((s) => s.status === 'scheduled').length,
    [sessions],
  );
  const outlookCount = outlookEvents.length;

  // Available slots = business hours in the visible range minus events in that range.
  // This is view-aware: day view shows ~10 slots, week ~50, month varies by business days.
  const availableSlots = useMemo(() => {
    const businessHoursInRange = countBusinessHoursInRange(dateRange.start, dateRange.end);
    const eventsInRange = countEventsInRange(calendarEvents, dateRange.start, dateRange.end);
    return Math.max(0, businessHoursInRange - eventsInRange);
  }, [calendarEvents, dateRange]);

  return {
    sessions,
    outlookEvents,
    calendarEvents,
    isLoading,
    isSyncing,
    error,
    isOrgEmail,
    isResolved,
    sessionCount,
    scheduledCount,
    outlookCount,
    availableSlots,
    dateRange,
    setDateRange,
    handleSyncCalendar,
  };
}
