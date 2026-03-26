/**
 * Unit tests for calendar-transforms.ts — pure functions, no React, no mocks needed.
 */
import {
  combineDateTime,
  calculateEndTime,
  sessionToCalendarEvent,
  outlookToCalendarEvent,
  transformSessions,
  transformOutlookEvents,
} from '@/app/(dashboard)/dashboard/calendar/calendar-transforms';
import {
  DEFAULT_SESSION_DURATION_MINUTES,
  CALENDAR_EVENT_TYPE,
} from '@/app/(dashboard)/dashboard/calendar/constants';
import type { Session } from '@/lib/services';
import type { OutlookEvent } from '@/lib/services';

// ── Fixtures ───────────────────────────────────────────────────────────────────

function makeSession(overrides: Partial<Session> = {}): Session {
  return {
    id: 'sess-001',
    caseId: 'CASE-ABCDEFGH',
    providerId: 'prov-001',
    sessionNumber: 1,
    type: 'individual',
    mode: 'video',
    status: 'scheduled',
    scheduledDate: '2024-03-25',
    scheduledTime: '10:00',
    duration: 60,
    location: null,
    notes: null,
    attendanceStatus: null,
    completedAt: null,
    createdAt: '2024-03-01T00:00:00.000Z',
    updatedAt: '2024-03-01T00:00:00.000Z',
    outlookEventId: null,
    ...overrides,
  };
}

function makeOutlookEvent(overrides: Partial<OutlookEvent> = {}): OutlookEvent {
  return {
    subject: 'Team Meeting',
    start: { dateTime: '2024-03-25T14:00:00', timeZone: 'Asia/Manila' },
    end: { dateTime: '2024-03-25T15:00:00', timeZone: 'Asia/Manila' },
    isOnlineMeeting: false,
    showAs: 'busy',
    categories: [],
    ...overrides,
  };
}

// ── combineDateTime ────────────────────────────────────────────────────────────

describe('combineDateTime', () => {
  it('combines date string and HH:MM time into a local Date', () => {
    const result = combineDateTime('2024-03-25', '10:30');
    expect(result.getFullYear()).toBe(2024);
    expect(result.getMonth()).toBe(2); // March = index 2
    expect(result.getDate()).toBe(25);
    expect(result.getHours()).toBe(10);
    expect(result.getMinutes()).toBe(30);
  });

  it('returns midnight when timeStr is null', () => {
    const result = combineDateTime('2024-03-25', null);
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
  });

  it('handles ISO date with T suffix correctly', () => {
    const result = combineDateTime('2024-03-25T00:00:00.000Z', '09:00');
    expect(result.getFullYear()).toBe(2024);
    expect(result.getMonth()).toBe(2);
    expect(result.getDate()).toBe(25);
    expect(result.getHours()).toBe(9);
  });

  it('handles 00:00 time as midnight', () => {
    const result = combineDateTime('2024-01-15', '00:00');
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
  });
});

// ── calculateEndTime ───────────────────────────────────────────────────────────

describe('calculateEndTime', () => {
  it('adds explicit duration minutes to start time', () => {
    const start = new Date(2024, 2, 25, 10, 0, 0);
    const end = calculateEndTime(start, 45);
    expect(end.getHours()).toBe(10);
    expect(end.getMinutes()).toBe(45);
  });

  it('uses DEFAULT_SESSION_DURATION_MINUTES when duration is null', () => {
    const start = new Date(2024, 2, 25, 10, 0, 0);
    const end = calculateEndTime(start, null);
    const expectedMinutes = new Date(start.getTime() + DEFAULT_SESSION_DURATION_MINUTES * 60_000);
    expect(end.getTime()).toBe(expectedMinutes.getTime());
  });

  it('does not mutate the original start date', () => {
    const start = new Date(2024, 2, 25, 10, 0, 0);
    const originalTime = start.getTime();
    calculateEndTime(start, 30);
    expect(start.getTime()).toBe(originalTime);
  });
});

// ── sessionToCalendarEvent ─────────────────────────────────────────────────────

describe('sessionToCalendarEvent', () => {
  it('returns a valid EventInput for a scheduled session', () => {
    const session = makeSession({ status: 'scheduled' });
    const event = sessionToCalendarEvent(session);

    expect(event).not.toBeNull();
    expect(event?.id).toBe('sess-001');
    expect(event?.classNames).toContain('fc-event-confirmed');
    expect(event?.extendedProps?.type).toBe(CALENDAR_EVENT_TYPE.SESSION);
    expect(event?.extendedProps?.session).toBe(session);
  });

  it('returns null for a session with null scheduledDate', () => {
    const session = makeSession({ scheduledDate: null });
    expect(sessionToCalendarEvent(session)).toBeNull();
  });

  it('uses DEFAULT_SESSION_DURATION_MINUTES when session.duration is null', () => {
    const session = makeSession({
      scheduledDate: '2024-03-25',
      scheduledTime: '09:00',
      duration: null,
    });
    const event = sessionToCalendarEvent(session);
    const expectedEnd = new Date(2024, 2, 25, 9 + DEFAULT_SESSION_DURATION_MINUTES / 60, 0);
    expect(event?.end).toEqual(expectedEnd);
  });

  it('truncates caseId to 8 chars in the title', () => {
    const session = makeSession({ caseId: 'ABCDEFGHIJKLMNOP' });
    const event = sessionToCalendarEvent(session);
    expect(event?.title).toBe('Case ABCDEFGH…');
  });

  it('uses "Session" title when caseId is null', () => {
    const session = makeSession({ caseId: null as unknown as string });
    const event = sessionToCalendarEvent(session);
    expect(event?.title).toBe('Session');
  });

  it.each<[Session['status'], string]>([
    ['scheduled', 'fc-event-confirmed'],
    ['completed', 'fc-event-confirmed'],
    ['cancelled', 'fc-event-cancelled'],
    ['no_show', 'fc-event-pending'],
    ['unscheduled', 'fc-event-pending'],
  ])('maps status %s → classNames containing %s', (status, expectedClass) => {
    const session = makeSession({ status });
    const event = sessionToCalendarEvent(session);
    expect(event?.classNames).toContain(expectedClass);
  });
});

// ── outlookToCalendarEvent ─────────────────────────────────────────────────────

describe('outlookToCalendarEvent', () => {
  it('maps subject, start, and end correctly for a named-timezone event', () => {
    // timeZone: 'Asia/Manila' — Graph returns local-time strings, no Z needed.
    // Use toEqual with the same ambiguous string so the assertion is timezone-agnostic.
    const outlookEvent = makeOutlookEvent();
    const event = outlookToCalendarEvent(outlookEvent);

    expect(event.title).toBe('Team Meeting');
    expect(event.start).toEqual(new Date('2024-03-25T14:00:00'));
    expect(event.end).toEqual(new Date('2024-03-25T15:00:00'));
  });

  it('parses UTC dateTime strings as UTC, not local time (timezone bug regression)', () => {
    // Regression guard: Graph API returns UTC times WITHOUT a Z suffix.
    // e.g. "2026-03-23T08:30:00.0000000" + timeZone:"UTC" = 8:30 AM UTC = 4:30 PM Manila.
    // Without the fix, new Date("...T08:30:00.0000000") treats it as LOCAL → shows 8:30 AM.
    // With the fix (append Z), new Date("...T08:30:00.0000000Z") = correct absolute time.
    const utcEvent = makeOutlookEvent({
      start: { dateTime: '2026-03-23T08:30:00.0000000', timeZone: 'UTC' },
      end: { dateTime: '2026-03-23T09:00:00.0000000', timeZone: 'UTC' },
    });
    const event = outlookToCalendarEvent(utcEvent);

    // new Date('...Z') is an absolute UTC timestamp — timezone-agnostic assertion.
    expect(event.start).toEqual(new Date('2026-03-23T08:30:00.0000000Z'));
    expect(event.end).toEqual(new Date('2026-03-23T09:00:00.0000000Z'));
  });

  it('does not double-append Z when dateTime already ends with Z', () => {
    const utcEvent = makeOutlookEvent({
      start: { dateTime: '2026-03-23T08:30:00Z', timeZone: 'UTC' },
      end: { dateTime: '2026-03-23T09:00:00Z', timeZone: 'UTC' },
    });
    const event = outlookToCalendarEvent(utcEvent);
    expect(event.start).toEqual(new Date('2026-03-23T08:30:00Z'));
  });

  it('does not modify dateTime when an offset is already present', () => {
    const offsetEvent = makeOutlookEvent({
      start: { dateTime: '2026-03-23T16:30:00+08:00', timeZone: 'Asia/Manila' },
      end: { dateTime: '2026-03-23T17:00:00+08:00', timeZone: 'Asia/Manila' },
    });
    const event = outlookToCalendarEvent(offsetEvent);
    expect(event.start).toEqual(new Date('2026-03-23T16:30:00+08:00'));
  });

  it('falls back to "Outlook Event" when subject is empty', () => {
    const event = outlookToCalendarEvent(makeOutlookEvent({ subject: '' }));
    expect(event.title).toBe('Outlook Event');
  });

  it('sets fc-event-outlook className', () => {
    const event = outlookToCalendarEvent(makeOutlookEvent());
    expect(event.classNames).toContain('fc-event-outlook');
  });

  it('preserves isOnlineMeeting in extendedProps', () => {
    const event = outlookToCalendarEvent(makeOutlookEvent({ isOnlineMeeting: true }));
    expect(event.extendedProps?.isOnlineMeeting).toBe(true);
  });

  it('sets extendedProps.type to OUTLOOK', () => {
    const event = outlookToCalendarEvent(makeOutlookEvent());
    expect(event.extendedProps?.type).toBe(CALENDAR_EVENT_TYPE.OUTLOOK);
  });
});

// ── transformSessions ─────────────────────────────────────────────────────────

describe('transformSessions', () => {
  it('filters out unscheduled (null scheduledDate) sessions', () => {
    const sessions = [
      makeSession({ id: 'a', scheduledDate: '2024-03-25' }),
      makeSession({ id: 'b', scheduledDate: null }),
      makeSession({ id: 'c', scheduledDate: '2024-03-26' }),
    ];
    const events = transformSessions(sessions);
    expect(events).toHaveLength(2);
    expect(events.map((e) => e.id)).toEqual(['a', 'c']);
  });

  it('returns empty array for empty input', () => {
    expect(transformSessions([])).toEqual([]);
  });
});

// ── transformOutlookEvents ─────────────────────────────────────────────────────

describe('transformOutlookEvents', () => {
  it('maps all events without filtering', () => {
    const events = [makeOutlookEvent(), makeOutlookEvent({ subject: 'Another' })];
    const result = transformOutlookEvents(events);
    expect(result).toHaveLength(2);
  });

  it('returns empty array for empty input', () => {
    expect(transformOutlookEvents([])).toEqual([]);
  });
});
