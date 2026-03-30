/**
 * Pure transform functions — no side effects, no React imports.
 * Converts domain objects to FullCalendar EventInput shapes.
 */
import type { EventInput } from '@fullcalendar/core';
import type { Session, OutlookEvent } from '@/lib/services';
import {
  DEFAULT_SESSION_DURATION_MINUTES,
  SESSION_STATUS_MAP,
  CALENDAR_EVENT_TYPE,
} from './constants';

/**
 * Combines an ISO date string and an HH:MM time string into a local Date.
 * Avoids UTC-offset issues by constructing from local year/month/day parts.
 * If `timeStr` is null, returns midnight on the given date.
 */
export function combineDateTime(dateStr: string, timeStr: string | null): Date {
  const datePart = dateStr.split('T')[0] ?? dateStr;
  const [yearStr, monthStr, dayStr] = datePart.split('-');
  const year = parseInt(yearStr ?? '1970', 10);
  const month = parseInt(monthStr ?? '1', 10) - 1;
  const day = parseInt(dayStr ?? '1', 10);

  if (!timeStr) return new Date(year, month, day);

  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = parseInt(hoursStr ?? '0', 10);
  const minutes = parseInt(minutesStr ?? '0', 10);
  return new Date(year, month, day, hours, minutes);
}

/**
 * Returns a new Date that is `durationMinutes` (or DEFAULT_SESSION_DURATION_MINUTES)
 * after `start`.
 */
export function calculateEndTime(start: Date, durationMinutes: number | null): Date {
  const end = new Date(start);
  end.setMinutes(end.getMinutes() + (durationMinutes ?? DEFAULT_SESSION_DURATION_MINUTES));
  return end;
}

/**
 * Converts a Session to a FullCalendar EventInput.
 * Returns null for unscheduled sessions (null scheduledDate).
 */
export function sessionToCalendarEvent(session: Session): EventInput | null {
  if (!session.scheduledDate) return null;

  const statusKey = SESSION_STATUS_MAP[session.status] ?? 'pending';
  const start = combineDateTime(session.scheduledDate, session.scheduledTime);
  const end = calculateEndTime(start, session.duration);
  const CASE_ID_DISPLAY_LENGTH = 8;
  let title = 'Session';
  if (session.caseId) {
    const caseIdDisplay =
      session.caseId.length > CASE_ID_DISPLAY_LENGTH
        ? `${session.caseId.slice(0, CASE_ID_DISPLAY_LENGTH)}…`
        : session.caseId;
    title = `Case ${caseIdDisplay}`;
  }

  return {
    id: session.id,
    title,
    start,
    end,
    classNames: [`fc-event-${statusKey}`],
    extendedProps: {
      type: CALENDAR_EVENT_TYPE.SESSION,
      session,
      statusKey,
    },
  };
}

/**
 * Parses a Microsoft Graph API dateTime string into a JavaScript Date.
 *
 * Graph API returns dateTime values WITHOUT a timezone indicator suffix
 * (e.g. "2026-03-23T08:30:00.0000000" — no Z, no +HH:MM).
 * When timeZone is "UTC", JavaScript's `new Date(str)` treats the ambiguous
 * string as LOCAL time, shifting the event 8 hours too early in UTC+8.
 * Appending "Z" forces UTC parsing, which the browser then converts correctly
 * to the local timezone for display.
 *
 * When timeZone is a named zone (e.g. "Asia/Manila"), Graph returns local-time
 * strings — JavaScript already treats them as local, so no suffix is needed.
 *
 * Exported so other pages (e.g. providers/schedule) can parse Graph dateTimes
 * with the same timezone-safe logic without duplicating the fix.
 */
export function parseOutlookDateTime(dateTime: string, timeZone: string): Date {
  if (timeZone === 'UTC' && !dateTime.endsWith('Z') && !dateTime.includes('+')) {
    return new Date(dateTime + 'Z');
  }
  return new Date(dateTime);
}

/**
 * Converts an OutlookEvent to a FullCalendar EventInput.
 */
export function outlookToCalendarEvent(event: OutlookEvent): EventInput {
  return {
    title: event.subject || 'Outlook Event',
    start: parseOutlookDateTime(event.start.dateTime, event.start.timeZone),
    end: parseOutlookDateTime(event.end.dateTime, event.end.timeZone),
    classNames: ['fc-event-outlook'],
    extendedProps: {
      type: CALENDAR_EVENT_TYPE.OUTLOOK,
      isOnlineMeeting: event.isOnlineMeeting,
      outlookEvent: event,
    },
  };
}

/**
 * Transforms an array of Sessions, filtering out unscheduled ones.
 */
export function transformSessions(sessions: Session[]): EventInput[] {
  return sessions
    .map(sessionToCalendarEvent)
    .filter((event): event is EventInput => event !== null);
}

/**
 * Transforms an array of OutlookEvents into FullCalendar EventInputs.
 */
export function transformOutlookEvents(events: OutlookEvent[]): EventInput[] {
  return events.map(outlookToCalendarEvent);
}
