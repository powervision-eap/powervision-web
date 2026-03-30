/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unnecessary-type-assertion */ // REASON: jest.requireMock() returns any; casts are required for type-safe mock access in Jest CJS module mode
/**
 * Integration tests for useCalendarData — verifies data-fetching, transforms,
 * stats calculation, Outlook sync, and cleanup (AbortController).
 */
import { renderHook, act, waitFor } from '@testing-library/react';
import { useCalendarData } from '@/app/(dashboard)/dashboard/calendar/use-calendar-data';

// ── Module mocks ───────────────────────────────────────────────────────────────
// All jest.mock calls are hoisted — use jest.fn() directly inside factory.

jest.mock('@/stores/ui-store', () => ({
  useToast: jest.fn(),
}));

jest.mock('@/lib/services', () => ({
  sessionsService: { list: jest.fn() },
  usersService: { getCalendar: jest.fn() },
}));

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

// ── Fixtures ───────────────────────────────────────────────────────────────────

const ORG_USER = { id: 'user-org-001', email: 'provider@powervisioneap.com' };
const EXT_USER = { id: 'user-ext-001', email: 'external@gmail.com' };

const SESSION_FIXTURES = [
  {
    id: 's1',
    caseId: 'CASE-001',
    providerId: null,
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
  },
  {
    id: 's2',
    caseId: 'CASE-002',
    providerId: null,
    sessionNumber: 1,
    type: 'couple',
    mode: 'phone',
    status: 'cancelled',
    scheduledDate: null,
    scheduledTime: null,
    duration: null,
    location: null,
    notes: null,
    attendanceStatus: null,
    completedAt: null,
    createdAt: '2024-03-01T00:00:00.000Z',
    updatedAt: '2024-03-01T00:00:00.000Z',
    outlookEventId: null,
  },
];

const OUTLOOK_FIXTURES = [
  {
    subject: 'Team Standup',
    start: { dateTime: '2024-03-25T09:00:00', timeZone: 'Asia/Manila' },
    end: { dateTime: '2024-03-25T09:30:00', timeZone: 'Asia/Manila' },
    isOnlineMeeting: true,
    showAs: 'busy',
    categories: [],
  },
];

// ── Mock accessors ─────────────────────────────────────────────────────────────

function getMocks() {
  const { sessionsService, usersService } = jest.requireMock('@/lib/services') as {
    sessionsService: { list: jest.Mock };
    usersService: { getCalendar: jest.Mock };
  };
  const { useAuthStore } = jest.requireMock('@/stores/auth-store') as {
    useAuthStore: jest.Mock;
  };
  const { useToast } = jest.requireMock('@/stores/ui-store') as {
    useToast: jest.Mock;
  };
  return {
    mockSessionsList: sessionsService.list,
    mockGetCalendar: usersService.getCalendar,
    mockUseAuthStore: useAuthStore,
    mockUseToast: useToast,
  };
}

function makeSessionsResponse(sessions = SESSION_FIXTURES) {
  return Promise.resolve({ data: { data: sessions, meta: { total: sessions.length } } });
}

function makeCalendarResponse(events = OUTLOOK_FIXTURES) {
  return Promise.resolve({ data: { data: events } });
}

function setupUser(user: { id: string; email: string } | null) {
  const { mockUseAuthStore } = getMocks();
  mockUseAuthStore.mockImplementation((selector?: (s: unknown) => unknown) => {
    const state = { user };
    return typeof selector === 'function' ? selector(state) : state;
  });
}

// ── Tests ──────────────────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
  const { mockSessionsList, mockGetCalendar, mockUseToast } = getMocks();
  setupUser(ORG_USER);
  mockSessionsList.mockReturnValue(makeSessionsResponse());
  mockGetCalendar.mockReturnValue(makeCalendarResponse());

  const mockAddToast = jest.fn();
  mockUseToast.mockReturnValue({ addToast: mockAddToast });
});

describe('useCalendarData', () => {
  describe('initial load', () => {
    it('calls sessionsService.list with page 1 and limit 200', async () => {
      const { mockSessionsList } = getMocks();
      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(mockSessionsList).toHaveBeenCalledWith(
        { page: 1, limit: 200 },
        expect.any(AbortSignal),
      );
    });

    it('sets sessions from the API response', async () => {
      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.sessions).toEqual(SESSION_FIXTURES);
    });

    it('transforms sessions into calendarEvents and filters unscheduled ones', async () => {
      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      // s1 has scheduledDate → included; s2 has null scheduledDate → excluded
      expect(result.current.calendarEvents.some((e) => e.id === 's1')).toBe(true);
      expect(result.current.calendarEvents.some((e) => e.id === 's2')).toBe(false);
    });
  });

  describe('Outlook auto-fetch', () => {
    it('calls usersService.getCalendar when user has org email', async () => {
      const { mockGetCalendar } = getMocks();
      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.isLoading).toBe(false));
      await waitFor(() => expect(mockGetCalendar).toHaveBeenCalled());

      expect(mockGetCalendar).toHaveBeenCalledWith(
        ORG_USER.id,
        expect.objectContaining({ start: expect.any(String), end: expect.any(String) }),
        expect.any(AbortSignal),
      );
    });

    it('sets outlookEvents from the response', async () => {
      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.outlookCount).toBe(1));

      expect(result.current.outlookEvents).toEqual(OUTLOOK_FIXTURES);
    });

    it('does NOT call usersService.getCalendar for non-org email', async () => {
      const { mockGetCalendar } = getMocks();
      setupUser(EXT_USER);
      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(mockGetCalendar).not.toHaveBeenCalled();
      expect(result.current.isOrgEmail).toBe(false);
    });
  });

  describe('stats calculation', () => {
    it('computes sessionCount, scheduledCount, outlookCount correctly', async () => {
      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.isLoading).toBe(false));
      await waitFor(() => expect(result.current.outlookCount).toBe(1));

      expect(result.current.sessionCount).toBe(2);
      expect(result.current.scheduledCount).toBe(1); // only s1 is 'scheduled'
      expect(result.current.outlookCount).toBe(1);
    });

    it('computes availableSlots as a non-negative integer based on the visible date range', async () => {
      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      // availableSlots = business hours in range - events in range (clamped to 0)
      expect(result.current.availableSlots).toBeGreaterThanOrEqual(0);
      // Default range covers ~5 business days × 10h = up to 50 slots; fixtures are in 2024 (out of range)
      expect(result.current.availableSlots).toBeGreaterThan(0);
    });

    it('clamps availableSlots to 0 when events in the visible range fill all business hours', async () => {
      const { mockSessionsList } = getMocks();
      // Use today's date so sessions fall inside the default date range
      const today = new Date();
      const todayStr = `${String(today.getFullYear())}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      const manySessions = Array.from({ length: 60 }, (_, index) => ({
        ...SESSION_FIXTURES[0],
        id: `s${index}`,
        scheduledDate: todayStr,
        scheduledTime: '10:00',
        status: 'scheduled',
      }));
      mockSessionsList.mockReturnValue(
        makeSessionsResponse(manySessions as typeof SESSION_FIXTURES),
      );

      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      // 60 events in range > max 50 business hours in any 7-day window → clamped to 0
      expect(result.current.availableSlots).toBe(0);
    });
  });

  describe('handleSyncCalendar', () => {
    it('calls usersService.getCalendar and shows success toast', async () => {
      const { mockGetCalendar, mockUseToast } = getMocks();
      const mockAddToast = jest.fn();
      mockUseToast.mockReturnValue({ addToast: mockAddToast });

      const { result } = renderHook(() => useCalendarData());
      await waitFor(() => expect(result.current.isLoading).toBe(false));

      mockGetCalendar.mockClear();
      mockGetCalendar.mockReturnValue(makeCalendarResponse(OUTLOOK_FIXTURES));

      await act(async () => {
        await result.current.handleSyncCalendar();
      });

      expect(mockGetCalendar).toHaveBeenCalledWith(
        ORG_USER.id,
        expect.objectContaining({ start: expect.any(String), end: expect.any(String) }),
      );
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success', title: 'Calendar synced' }),
      );
    });

    it('shows warning toast when no userId is available', async () => {
      const { mockGetCalendar, mockUseToast } = getMocks();
      const mockAddToast = jest.fn();
      mockUseToast.mockReturnValue({ addToast: mockAddToast });

      setupUser(null);
      const { result } = renderHook(() => useCalendarData());
      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        await result.current.handleSyncCalendar();
      });

      expect(mockGetCalendar).not.toHaveBeenCalled();
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'warning', title: 'No user selected' }),
      );
    });

    it('shows error toast when sync API call fails', async () => {
      const { mockGetCalendar, mockUseToast } = getMocks();
      const mockAddToast = jest.fn();
      mockUseToast.mockReturnValue({ addToast: mockAddToast });

      const { result } = renderHook(() => useCalendarData());
      await waitFor(() => expect(result.current.isLoading).toBe(false));

      mockGetCalendar.mockClear();
      mockGetCalendar.mockRejectedValue(new Error('Network error'));

      await act(async () => {
        await result.current.handleSyncCalendar();
      });

      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error', title: 'Sync failed' }),
      );
    });
  });

  describe('error handling', () => {
    it('sets error string when sessionsService.list rejects', async () => {
      const { mockSessionsList } = getMocks();
      mockSessionsList.mockRejectedValue(new Error('API unavailable'));

      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.error).toBeTruthy();
      expect(typeof result.current.error).toBe('string');
    });
  });

  describe('setDateRange — infinite loop prevention', () => {
    it('fetches sessions exactly once on mount', async () => {
      const { mockSessionsList } = getMocks();
      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(mockSessionsList).toHaveBeenCalledTimes(1);
    });

    it('does NOT re-fetch sessions when dateRange changes', async () => {
      // Regression guard: sessions had [dateRange] in its useEffect deps, causing an
      // infinite loop (FullCalendar fires datesSet → setDateRange → sessions re-fetch
      // → calendarEvents change → FullCalendar re-renders → datesSet fires again).
      const { mockSessionsList } = getMocks();
      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.isLoading).toBe(false));
      const callCountAfterMount = mockSessionsList.mock.calls.length;

      act(() => {
        result.current.setDateRange({
          start: new Date('2024-04-01'),
          end: new Date('2024-04-07T23:59:59.999'),
        });
      });

      // Flush any microtasks/timers that a re-fetch would require
      await act(async () => {
        await new Promise<void>((resolve) => setTimeout(resolve, 100));
      });

      // Sessions must not have been re-fetched — the effect has no dateRange dep
      expect(mockSessionsList.mock.calls.length).toBe(callCountAfterMount);
    });

    it('re-fetches Outlook events when dateRange changes', async () => {
      // Outlook events ARE date-range-dependent and must still re-fetch on navigation.
      const { mockGetCalendar } = getMocks();
      const { result } = renderHook(() => useCalendarData());

      await waitFor(() => expect(result.current.isLoading).toBe(false));
      await waitFor(() => expect(mockGetCalendar).toHaveBeenCalled());

      const callCountAfterMount = mockGetCalendar.mock.calls.length;

      const newStart = new Date('2024-04-01');
      const newEnd = new Date('2024-04-07T23:59:59.999');

      act(() => {
        result.current.setDateRange({ start: newStart, end: newEnd });
      });

      await waitFor(() =>
        expect(mockGetCalendar.mock.calls.length).toBeGreaterThan(callCountAfterMount),
      );

      // Verify the new date range was passed to the Outlook API call.
      // Use the same Date objects to derive expected ISO strings so the assertion is
      // timezone-agnostic (the hook calls .toISOString() on whatever Date it receives).
      const lastCall = mockGetCalendar.mock.calls[mockGetCalendar.mock.calls.length - 1] as [
        string,
        { start: string; end: string },
        AbortSignal,
      ];
      expect(lastCall[1]).toMatchObject({
        start: newStart.toISOString(),
        end: newEnd.toISOString(),
      });
    });
  });
});
