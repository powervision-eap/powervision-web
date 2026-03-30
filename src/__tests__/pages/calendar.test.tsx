/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unnecessary-type-assertion */ // REASON: jest.requireMock() returns any; casts are required for type-safe mock access in Jest CJS module mode
/**
 * Page-level tests for CalendarPage.
 * PVCalendar is mocked — it delegates to FullCalendar which renders complex DOM
 * that jsdom cannot handle. We test page-level orchestration here; PVCalendar
 * itself is tested in its own unit test file.
 */
import React from 'react';
import { render, screen, act } from '@testing-library/react';
import CalendarPage from '@/app/(dashboard)/dashboard/calendar/page';
import type {
  CalendarData,
  CalendarDateRange,
} from '@/app/(dashboard)/dashboard/calendar/use-calendar-data';
import type { EventInput } from '@fullcalendar/core';
import type { PVCalendarProps, DateRange } from '@/components/ui';

// ── PVCalendar mock ────────────────────────────────────────────────────────────
// Instead of mocking FullCalendar internals, we mock the PVCalendar wrapper so
// we can capture the callbacks the page passes and invoke them in tests.

let capturedOnEventClick: ((event: EventInput) => void) | null = null;
let capturedOnDateRangeChange: ((range: DateRange) => void) | null = null;

jest.mock('@/components/ui/calendar-view', () => {
  const MockPVCalendar = (props: PVCalendarProps) => {
    capturedOnEventClick = props.onEventClick ?? null;
    capturedOnDateRangeChange = props.onDateRangeChange ?? null;
    return (
      <div data-testid="fullcalendar">
        {props.legendItems?.map((item) => (
          <span key={item.key}>{item.label}</span>
        ))}
      </div>
    );
  };
  MockPVCalendar.displayName = 'PVCalendar';
  return { PVCalendar: MockPVCalendar };
});

// FullCalendar sub-deps (may still be imported transitively)
jest.mock('@fullcalendar/react', () => ({ __esModule: true, default: () => null }));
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

jest.mock('@/hooks/use-media-query', () => ({
  useIsMobile: jest.fn(() => false),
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

// CSS import mock
jest.mock('@/components/ui/fullcalendar-overrides.css', () => ({}), { virtual: true });

// ── Tests ──────────────────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
  capturedOnEventClick = null;
  capturedOnDateRangeChange = null;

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
});

describe('CalendarPage — stats cards', () => {
  it('renders PV Sessions count', () => {
    render(<CalendarPage />);
    expect(screen.getByText('PV Sessions')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('renders Scheduled count', () => {
    render(<CalendarPage />);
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

describe('CalendarPage — PVCalendar render', () => {
  it('renders the PVCalendar component', () => {
    render(<CalendarPage />);
    expect(screen.getByTestId('fullcalendar')).toBeInTheDocument();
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

  it('opens modal when onEventClick is triggered', () => {
    render(<CalendarPage />);

    expect(capturedOnEventClick).not.toBeNull();

    act(() => {
      capturedOnEventClick!(mockSessionEvent);
    });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('modal is closed by default', () => {
    render(<CalendarPage />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('CalendarPage — legend', () => {
  it('renders legend with Scheduled, Pending, Cancelled, Outlook, and Available', () => {
    render(<CalendarPage />);
    expect(screen.getAllByText('Scheduled').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
    expect(screen.getByText('Outlook')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
  });
});

describe('CalendarPage — handleDateRangeChange (infinite loop prevention)', () => {
  // Regression guard: the page's handleDateRangeChange wraps setDateRange in a
  // functional updater that compares timestamps. If the range hasn't changed, the
  // updater returns prev (same reference) so React skips the state update.

  it('returns prev state when onDateRangeChange fires with the same timestamps', () => {
    render(<CalendarPage />);

    expect(capturedOnDateRangeChange).not.toBeNull();
    mockSetDateRange.mockClear();

    act(() => {
      capturedOnDateRangeChange!({
        start: new Date(defaultDateRange.start),
        end: new Date(defaultDateRange.end),
      });
    });

    expect(mockSetDateRange).toHaveBeenCalledTimes(1);
    const updater = mockSetDateRange.mock.calls[0]![0] as (
      prev: CalendarDateRange,
    ) => CalendarDateRange;
    const result = updater(defaultDateRange);
    expect(result).toBe(defaultDateRange);
  });

  it('returns new range when onDateRangeChange fires with different timestamps', () => {
    render(<CalendarPage />);

    expect(capturedOnDateRangeChange).not.toBeNull();
    mockSetDateRange.mockClear();

    const newStart = new Date('2024-04-01');
    const newEnd = new Date('2024-04-08');

    act(() => {
      capturedOnDateRangeChange!({ start: newStart, end: newEnd });
    });

    expect(mockSetDateRange).toHaveBeenCalledTimes(1);
    const updater = mockSetDateRange.mock.calls[0]![0] as (
      prev: CalendarDateRange,
    ) => CalendarDateRange;
    const result = updater(defaultDateRange);
    expect(result).toEqual({ start: newStart, end: newEnd });
  });

  it('returns prev state for already-current dates after a different-date call', () => {
    render(<CalendarPage />);

    mockSetDateRange.mockClear();

    act(() => {
      capturedOnDateRangeChange!({ start: new Date('2024-04-01'), end: new Date('2024-04-08') });
    });

    expect(mockSetDateRange).toHaveBeenCalledTimes(1);
    mockSetDateRange.mockClear();

    act(() => {
      capturedOnDateRangeChange!({
        start: new Date(defaultDateRange.start),
        end: new Date(defaultDateRange.end),
      });
    });

    expect(mockSetDateRange).toHaveBeenCalledTimes(1);
    const updater = mockSetDateRange.mock.calls[0]![0] as (
      prev: CalendarDateRange,
    ) => CalendarDateRange;
    const result = updater(defaultDateRange);
    expect(result).toBe(defaultDateRange);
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
