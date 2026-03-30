/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent, act, within } from '@testing-library/react';
import LoginHistoryPage from '@/app/(dashboard)/dashboard/settings/security/history/page';
import api, { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
  getErrorMessage: jest.fn((err: unknown) => {
    if (err instanceof Error) return err.message;
    return 'An error occurred';
  }),
}));

// Typed references to mocked functions
const mockApiGet = (api as unknown as { get: jest.Mock }).get;
const mockGetErrorMessage = getErrorMessage as jest.Mock;

// ── Fixtures ──────────────────────────────────────────────────────────────────

const makeEvent = (id: string, status: 'success' | 'failed' | 'info', location = 'Manila') => ({
  id,
  action: 'Login',
  device: 'Chrome / Windows',
  location,
  ip: '192.168.1.1',
  timestamp: '2026-01-01 09:00:00',
  status,
});

const makePage1Response = (summary?: {
  totalLogins: number;
  failedAttempts: number;
  uniqueLocations: number;
}) => ({
  data: {
    data: [makeEvent('1', 'success'), makeEvent('2', 'failed', 'Unknown')],
    meta: { total: 4, hasNext: true },
    ...(summary ? { summary } : {}),
  },
});

const makePage2Response = () => ({
  data: {
    data: [makeEvent('3', 'success', 'Cebu'), makeEvent('4', 'success', 'Davao')],
    meta: { total: 4, hasNext: false },
  },
});

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('LoginHistoryPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('sets summary from response.data.summary when provided', async () => {
    mockApiGet.mockResolvedValue(
      makePage1Response({ totalLogins: 50, failedAttempts: 5, uniqueLocations: 3 }),
    );

    render(<LoginHistoryPage />);

    await waitFor(() => expect(screen.getByText('50')).toBeInTheDocument());
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('derives summary from current page events when server summary is absent', async () => {
    // page 1: 1 success (Manila), 1 failed (Unknown) — no server summary
    // expected: totalLogins=1, failedAttempts=1, uniqueLocations=1
    mockApiGet.mockResolvedValue(makePage1Response(/* no summary */));

    render(<LoginHistoryPage />);

    // Wait for data to load (loading skeleton disappears once labels render)
    await waitFor(() => expect(screen.getByText('Total Logins')).toBeInTheDocument());

    // Scope assertions to each card to avoid ambiguous text matches
    const totalCard = screen.getByText('Total Logins').parentElement!;
    expect(within(totalCard).getByText('1')).toBeInTheDocument();

    const failedCard = screen.getByText('Failed Attempts').parentElement!;
    expect(within(failedCard).getByText('1')).toBeInTheDocument();
  });

  it('accumulates summary across pages when server summary is absent (Load More)', async () => {
    // page 1: 1 success (Manila), 1 failed (Unknown) — no server summary
    mockApiGet.mockResolvedValueOnce(makePage1Response());
    // page 2: 2 success (Cebu, Davao) — no server summary
    mockApiGet.mockResolvedValueOnce(makePage2Response());

    render(<LoginHistoryPage />);

    // Wait for page 1 to load
    await waitFor(() => expect(screen.getByText('Load More')).toBeInTheDocument());

    // Click Load More (fireEvent wraps in act automatically via RTL)
    act(() => {
      fireEvent.click(screen.getByText('Load More'));
    });

    // After page 2: accumulated success = 1 (p1) + 2 (p2) = 3
    // Scope to "Total Logins" card to avoid clash with uniqueLocations value
    await waitFor(() => {
      const totalCard = screen.getByText('Total Logins').parentElement!;
      expect(within(totalCard).getByText('3')).toBeInTheDocument();
    });
  });

  it('appends events when Load More is clicked', async () => {
    mockApiGet.mockResolvedValueOnce(makePage1Response());
    mockApiGet.mockResolvedValueOnce(makePage2Response());

    render(<LoginHistoryPage />);

    await waitFor(() => expect(screen.getByText('Load More')).toBeInTheDocument());

    // Initial events: 2 from page 1
    expect(screen.getAllByText('Login').length).toBe(2);

    act(() => {
      fireEvent.click(screen.getByText('Load More'));
    });

    // After load more: 4 events total
    await waitFor(() => expect(screen.getAllByText('Login').length).toBe(4));
  });

  it('"Download Log" button renders as disabled', async () => {
    mockApiGet.mockResolvedValue(
      makePage1Response({ totalLogins: 1, failedAttempts: 0, uniqueLocations: 1 }),
    );

    render(<LoginHistoryPage />);

    await waitFor(() => expect(screen.getByText('Download Log')).toBeInTheDocument());

    const downloadBtn = screen.getByText('Download Log').closest('button');
    expect(downloadBtn).toBeDisabled();
    expect(downloadBtn).toHaveAttribute('title', 'Coming soon');
  });

  it('shows error state when API call fails', async () => {
    mockApiGet.mockRejectedValue(new Error('Network error'));
    mockGetErrorMessage.mockReturnValue('Network error');

    render(<LoginHistoryPage />);

    await waitFor(() => expect(screen.getByText('Network error')).toBeInTheDocument());
    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });
});
