/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unnecessary-type-assertion */ // REASON: jest.requireMock() returns any; casts are required for type-safe mock access in Jest CJS module mode
/**
 * Page-level tests for CalendarPage.
 * FullCalendar is mocked — it renders complex DOM that jsdom cannot handle.
 * useCalendarData is mocked to return controlled test data.
 */
import React from 'react';
import { render, screen, act } from '@testing-library/react';
import CalendarPage from '@/app/(dashboard)/dashboard/calendar/page';
import type {
  CalendarData,
  CalendarDateRange,
} from '@/app/(dashboard)/dashboard/calendar/use-calendar-data';
import type { EventInput } from '@fullcalendar/core';

// ── FullCalendar mock ──────────────────────────────────────────────────────────
// FullCalendar renders complex DOM that jsdom can't handle; mock the whole module.

let capturedEventClick:
  | ((arg: { event: { toPlainObject: (opts?: unknown) => EventInput } }) => void)
  | null = null;
let capturedDatesSet: ((arg: { start: Date; end: Date }) => void) | null = null;
let capturedInitialView: string | undefined;

jest.mock('@fullcalendar/react', () => {
  const MockFullCalendar = (props: {
    initialView?: string;
    eventClick?: (arg: unknown) => void;
    datesSet?: (arg: { start: Date; end: Date }) => void;
  }) => {
    capturedEventClick = props.eventClick ?? null;
    capturedDatesSet = props.datesSet ?? null;
    capturedInitialView = props.initialView;
    return <div data-testid="fullcalendar" data-view={props.initialView} />;
  };
  MockFullCalendar.displayName = 'FullCalendar';
  // __esModule: true ensures default import works correctly in Jest's CJS mode
  return { __esModule: true, default: MockFullCalendar };
});

jest.mock('@fullcalendar/daygrid', () => ({ __esModule: true, default: {} }));
jest.mock('@fullcalendar/timegrid', () => ({ __esModule: true, default: {} }));
jest.mock('@fullcalendar/interaction', () => ({ __esModule: true, default: {} }));

// ── Hook mock ──────────────────────────────────────────────────────────────────

const mockSetDateRange = jest.fn();
const mockHandleSyncCalendar = jest.fn();

const defaultDateRange: CalendarDateRange = {
  start: new Date('2024-03-25'),
  end: new Date('2024-04-01'),
};

let mockCalendarData: CalendarData = {
  sessions: [],
  outlookEvents: [],
  calendarEvents: [],
  isLoading: false,
  isSyncing: false,
  error: null,
  isOrgEmail: true,
  isResolved: true,
  sessionCount: 5,
  scheduledCount: 3,
  outlookCount: 2,
  availableSlots: 43,
  dateRange: defaultDateRange,
  setDateRange: mockSetDateRange,
  handleSyncCalendar: mockHandleSyncCalendar,
};

jest.mock('@/app/(dashboard)/dashboard/calendar/use-calendar-data', () => ({
  useCalendarData: jest.fn(() => mockCalendarData),
}));

// ── Other mocks ────────────────────────────────────────────────────────────────

let mockIsMobile = false;
jest.mock('@/hooks/use-media-query', () => ({
  useIsMobile: jest.fn(() => mockIsMobile),
}));

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn((selector?: (s: unknown) => unknown) => {
    const state = { user: { id: 'u1', email: 'test@powervisioneap.com' } };
    return typeof selector === 'function' ? selector(state) : state;
  }),
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

// CSS import mock (Next.js jest doesn't process CSS by default)
jest.mock('@/app/(dashboard)/dashboard/calendar/fullcalendar-overrides.css', () => ({}), {
  virtual: true,
});

// ── Tests ──────────────────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
  capturedEventClick = null;
  capturedDatesSet = null;
  capturedInitialView = undefined;
  mockIsMobile = false;

  mockCalendarData = {
    sessions: [],
    outlookEvents: [],
    calendarEvents: [],
    isLoading: false,
    isSyncing: false,
    error: null,
    isOrgEmail: true,
    isResolved: true,
    sessionCount: 5,
    scheduledCount: 3,
    outlookCount: 2,
    availableSlots: 43,
    dateRange: defaultDateRange,
    setDateRange: mockSetDateRange,
    handleSyncCalendar: mockHandleSyncCalendar,
  };

  const { useCalendarData } = jest.requireMock(
    '@/app/(dashboard)/dashboard/calendar/use-calendar-data',
  ) as { useCalendarData: jest.Mock };
  useCalendarData.mockReturnValue(mockCalendarData);

  const { useIsMobile } = jest.requireMock('@/hooks/use-media-query') as {
    useIsMobile: jest.Mock;
  };
  useIsMobile.mockReturnValue(false);
});

describe('CalendarPage — stats cards', () => {
  it('renders PV Sessions count', () => {
    render(<CalendarPage />);
    expect(screen.getByText('PV Sessions')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('renders Scheduled count', () => {
    render(<CalendarPage />);
    // "Scheduled" appears in both the stats card and the legend
    const scheduledElements = screen.getAllByText('Scheduled');
    expect(scheduledElements.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('renders Available Slots count', () => {
    render(<CalendarPage />);
    expect(screen.getByText('Available Slots')).toBeInTheDocument();
    expect(screen.getByText('43')).toBeInTheDocument();
  });

  it('renders Outlook Events card for org email users', () => {
    render(<CalendarPage />);
    expect(screen.getByText('Outlook Events')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('hides Outlook Events card for non-org email users', () => {
    const { useCalendarData } = jest.requireMock(
      '@/app/(dashboard)/dashboard/calendar/use-calendar-data',
    ) as { useCalendarData: jest.Mock };
    useCalendarData.mockReturnValue({ ...mockCalendarData, isOrgEmail: false });

    render(<CalendarPage />);
    expect(screen.queryByText('Outlook Events')).not.toBeInTheDocument();
  });
});

describe('CalendarPage — non-org email banner', () => {
  it('shows non-org email warning when isOrgEmail is false and isResolved is true', () => {
    const { useCalendarData } = jest.requireMock(
      '@/app/(dashboard)/dashboard/calendar/use-calendar-data',
    ) as { useCalendarData: jest.Mock };
    useCalendarData.mockReturnValue({ ...mockCalendarData, isOrgEmail: false, isResolved: true });

    render(<CalendarPage />);
    expect(screen.getByText(/does not have an/)).toBeInTheDocument();
  });

  it('hides the warning when isOrgEmail is true', () => {
    render(<CalendarPage />);
    expect(screen.queryByText(/does not have an/)).not.toBeInTheDocument();
  });
});

describe('CalendarPage — sync button', () => {
  it('renders Sync Outlook button for org email users', () => {
    render(<CalendarPage />);
    expect(screen.getByRole('button', { name: /sync outlook/i })).toBeInTheDocument();
  });

  it('hides Sync Outlook button for non-org email users', () => {
    const { useCalendarData } = jest.requireMock(
      '@/app/(dashboard)/dashboard/calendar/use-calendar-data',
    ) as { useCalendarData: jest.Mock };
    useCalendarData.mockReturnValue({ ...mockCalendarData, isOrgEmail: false });

    render(<CalendarPage />);
    expect(screen.queryByRole('button', { name: /sync outlook/i })).not.toBeInTheDocument();
  });
});

describe('CalendarPage — FullCalendar render', () => {
  it('renders the FullCalendar component', () => {
    render(<CalendarPage />);
    expect(screen.getByTestId('fullcalendar')).toBeInTheDocument();
  });

  it('uses timeGridDay as initialView on mobile', () => {
    const { useIsMobile } = jest.requireMock('@/hooks/use-media-query') as {
      useIsMobile: jest.Mock;
    };
    useIsMobile.mockReturnValue(true);

    render(<CalendarPage />);
    expect(capturedInitialView).toBe('timeGridDay');
  });

  it('uses timeGridWeek as initialView on desktop', () => {
    render(<CalendarPage />);
    expect(capturedInitialView).toBe('timeGridWeek');
  });
});

describe('CalendarPage — session detail modal', () => {
  const mockSessionEvent: EventInput = {
    id: 's1',
    title: 'Case ABCDEFGH…',
    extendedProps: {
      type: 'session',
      session: {
        id: 's1',
        caseId: 'CASE-ABCDEFGH',
        status: 'scheduled',
        type: 'individual',
        mode: 'video',
        scheduledDate: '2024-03-25',
        scheduledTime: '10:00',
        duration: 60,
        location: null,
        notes: null,
        attendanceStatus: null,
        outlookEventId: null,
      },
    },
  };

  it('opens modal when eventClick is triggered', () => {
    render(<CalendarPage />);

    expect(capturedEventClick).not.toBeNull();

    const clickArg = {
      event: {
        toPlainObject: (_opts?: unknown) => mockSessionEvent,
      },
    };

    act(() => {
      if (capturedEventClick) {
        capturedEventClick(clickArg as Parameters<typeof capturedEventClick>[0]);
      }
    });

    // Dialog renders via Radix portal to document.body — screen queries the full document
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('modal is closed by default', () => {
    render(<CalendarPage />);
    // The dialog title should not be visible when no event is selected
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('CalendarPage — legend', () => {
  it('renders legend with Scheduled, Pending, Cancelled, Outlook, and Available', () => {
    render(<CalendarPage />);
    // "Scheduled" appears in both stats card and legend; use getAllByText
    expect(screen.getAllByText('Scheduled').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
    expect(screen.getByText('Outlook')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
  });
});

describe('CalendarPage — handleDatesSet stable reference (infinite loop prevention)', () => {
  // Regression guard: handleDatesSet previously called setDateRange({ start, end }) with
  // a fresh object every time FullCalendar fired datesSet — even when the dates hadn't
  // changed. This created a render loop:
  //   FullCalendar datesSet → setDateRange (new ref) → effect re-runs → fetch → setState
  //   → FullCalendar re-renders → datesSet fires again → ...
  //
  // The fix: handleDatesSet uses a functional updater that returns `prev` when timestamps
  // match, so React bails out of the re-render.

  it('passes a functional updater to setDateRange when datesSet fires', () => {
    render(<CalendarPage />);

    expect(capturedDatesSet).not.toBeNull();

    act(() => {
      capturedDatesSet!({ start: new Date('2024-03-25'), end: new Date('2024-04-01') });
    });

    // setDateRange should be called with a function (functional updater), not a plain object
    expect(mockSetDateRange).toHaveBeenCalledWith(expect.any(Function));
  });

  it('updater returns the same prev reference when dates are identical (no re-render)', () => {
    render(<CalendarPage />);

    const prevRange = { start: new Date('2024-03-25'), end: new Date('2024-04-01') };

    act(() => {
      // Fire datesSet with the exact same timestamps as prev
      capturedDatesSet!({
        start: new Date('2024-03-25'), // same ms as prevRange.start
        end: new Date('2024-04-01'), //  same ms as prevRange.end
      });
    });

    const updater = mockSetDateRange.mock.calls[0][0] as (
      prev: CalendarDateRange,
    ) => CalendarDateRange;

    const result = updater(prevRange);

    // Must be the exact same reference → React bails out → no downstream effects fire
    expect(result).toBe(prevRange);
  });

  it('updater returns a new object when dates differ (re-render is expected)', () => {
    render(<CalendarPage />);

    const prevRange = { start: new Date('2024-03-25'), end: new Date('2024-04-01') };
    const newStart = new Date('2024-04-01');
    const newEnd = new Date('2024-04-08');

    act(() => {
      capturedDatesSet!({ start: newStart, end: newEnd });
    });

    const updater = mockSetDateRange.mock.calls[0][0] as (
      prev: CalendarDateRange,
    ) => CalendarDateRange;

    const result = updater(prevRange);

    // Must be a new reference → React triggers re-render → Outlook re-fetches for new range
    expect(result).not.toBe(prevRange);
    expect(result.start).toBe(newStart);
    expect(result.end).toBe(newEnd);
  });
});

describe('CalendarPage — loading state', () => {
  it('renders skeleton when isLoading is true', () => {
    const { useCalendarData } = jest.requireMock(
      '@/app/(dashboard)/dashboard/calendar/use-calendar-data',
    ) as { useCalendarData: jest.Mock };
    useCalendarData.mockReturnValue({ ...mockCalendarData, isLoading: true });

    render(<CalendarPage />);
    expect(screen.queryByTestId('fullcalendar')).not.toBeInTheDocument();
  });
});

describe('CalendarPage — error state', () => {
  it('renders error message when error is set', () => {
    const { useCalendarData } = jest.requireMock(
      '@/app/(dashboard)/dashboard/calendar/use-calendar-data',
    ) as { useCalendarData: jest.Mock };
    useCalendarData.mockReturnValue({
      ...mockCalendarData,
      isLoading: false,
      error: 'Failed to load sessions',
    });

    render(<CalendarPage />);
    expect(screen.getByText('Failed to load sessions')).toBeInTheDocument();
  });

  it('renders Try Again button in error state', () => {
    const { useCalendarData } = jest.requireMock(
      '@/app/(dashboard)/dashboard/calendar/use-calendar-data',
    ) as { useCalendarData: jest.Mock };
    useCalendarData.mockReturnValue({
      ...mockCalendarData,
      isLoading: false,
      error: 'API error',
    });

    render(<CalendarPage />);
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});
