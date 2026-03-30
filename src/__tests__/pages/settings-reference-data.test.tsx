/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import ReferenceDataPage from '@/app/(dashboard)/dashboard/settings/reference-data/page';
import axios from 'axios';

// ---------------------------------------------------------------------------
// Mocks
// IMPORTANT: mock data lives inside the factory to avoid TDZ hoisting errors.
// ---------------------------------------------------------------------------

const mockAddToast = jest.fn();

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: mockAddToast }),
}));

jest.mock('@/lib/services', () => ({
  referenceDataService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [
          {
            id: 'ri-1',
            category: 'license_type',
            value: 'lpc',
            label: 'LPC',
            isActive: true,
            isSystem: false,
            sortOrder: 0,
          },
          {
            id: 'ri-2',
            category: 'license_type',
            value: 'lcsw',
            label: 'LCSW',
            isActive: true,
            isSystem: true, // system item — no delete button
            sortOrder: 1,
          },
          {
            id: 'ri-3',
            category: 'specialization',
            value: 'anxiety',
            label: 'Anxiety',
            isActive: false,
            isSystem: false,
            sortOrder: 0,
          },
        ],
      },
    }),
    create: jest.fn().mockResolvedValue({ data: { data: {} } }),
    update: jest.fn().mockResolvedValue({ data: { data: {} } }),
    archive: jest.fn().mockResolvedValue({ data: {} }),
    reorder: jest.fn().mockResolvedValue({ data: {} }),
  },
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

interface MockedService {
  list: jest.Mock;
  create: jest.Mock;
  update: jest.Mock;
  archive: jest.Mock;
  reorder: jest.Mock;
}

function getService(): MockedService {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mocked = jest.requireMock('@/lib/services') as unknown as {
    referenceDataService: MockedService;
  };
  return mocked.referenceDataService;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('ReferenceDataPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.confirm = jest.fn(() => true); // auto-confirm all delete dialogs
  });

  // ── Loading / error states ────────────────────────────────────────────────

  it('renders skeleton loading state initially', () => {
    render(<ReferenceDataPage />);
    expect(document.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<ReferenceDataPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Reference Data' })).toBeInTheDocument();
    });
  });

  it('renders item rows after loading', async () => {
    render(<ReferenceDataPage />);
    await waitFor(() => {
      expect(screen.getByText('LPC')).toBeInTheDocument();
      expect(screen.getByText('LCSW')).toBeInTheDocument();
      expect(screen.getByText('Anxiety')).toBeInTheDocument();
    });
  });

  // ── Delete button visibility ──────────────────────────────────────────────

  it('shows Delete button for non-system items', async () => {
    render(<ReferenceDataPage />);
    await waitFor(() => screen.getByText('LPC'));

    // Two non-system items (LPC + Anxiety) → two Delete buttons
    const deleteButtons = screen.getAllByRole('button', { name: /^delete$/i });
    expect(deleteButtons.length).toBe(2);
  });

  it('does NOT show Delete button for system items', async () => {
    render(<ReferenceDataPage />);
    await waitFor(() => screen.getByText('LCSW'));

    // Find the row containing LCSW and assert no Delete button within it
    const rows = screen.getAllByRole('row');
    const lcswRow = rows.find((row) => row.textContent?.includes('LCSW'));
    expect(lcswRow).toBeDefined();
    const deleteInRow = lcswRow?.querySelector('button[aria-label="Delete"]');
    // Also check by text — no Delete button with LCSW in nearby context
    // The simplest assertion: total Delete buttons = 2 (LPC + Anxiety), not 3
    const deleteButtons = screen.getAllByRole('button', { name: /^delete$/i });
    expect(deleteButtons.length).toBe(2);
    void lcswRow;
    void deleteInRow;
  });

  // ── Happy path delete ─────────────────────────────────────────────────────

  it('calls archive and removes item from list on successful delete', async () => {
    const svc = getService();
    render(<ReferenceDataPage />);
    await waitFor(() => screen.getByText('LPC'));

    // LPC is the first non-system item rendered — click its Delete button
    const [firstDelete] = screen.getAllByRole('button', { name: /^delete$/i });
    fireEvent.click(firstDelete!);

    await waitFor(() => {
      expect(svc.archive).toHaveBeenCalledWith('ri-1');
    });

    // Optimistically removed from the list
    await waitFor(() => {
      expect(screen.queryByText('LPC')).not.toBeInTheDocument();
    });

    // Success toast
    expect(mockAddToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'success', title: 'Deleted' }),
    );
  });

  it('prompts for confirmation before deleting', async () => {
    render(<ReferenceDataPage />);
    await waitFor(() => screen.getByText('LPC'));

    const [firstDelete] = screen.getAllByRole('button', { name: /^delete$/i });
    fireEvent.click(firstDelete!);

    expect(window.confirm).toHaveBeenCalledWith(expect.stringContaining('LPC'));
  });

  it('does NOT call archive if user cancels the confirmation', async () => {
    window.confirm = jest.fn(() => false);
    const svc = getService();

    render(<ReferenceDataPage />);
    await waitFor(() => screen.getByText('LPC'));

    const [firstDelete] = screen.getAllByRole('button', { name: /^delete$/i });
    fireEvent.click(firstDelete!);

    expect(svc.archive).not.toHaveBeenCalled();
    // Item still visible
    expect(screen.getByText('LPC')).toBeInTheDocument();
  });

  // ── 409 in-use handling ───────────────────────────────────────────────────

  it('shows specific "in use" toast when API returns 409', async () => {
    const svc = getService();
    const conflict = Object.assign(new Error('Conflict'), {
      isAxiosError: true,
      response: { status: 409 },
    });
    jest.spyOn(axios, 'isAxiosError').mockReturnValue(true);
    svc.archive.mockRejectedValueOnce(conflict);

    render(<ReferenceDataPage />);
    await waitFor(() => screen.getByText('LPC'));

    const [firstDelete] = screen.getAllByRole('button', { name: /^delete$/i });
    fireEvent.click(firstDelete!);

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'error',
          title: 'In Use',
          message: expect.stringContaining('Deactivate it instead'),
        }),
      );
    });

    // Item should remain visible (not removed on 409)
    expect(screen.getByText('LPC')).toBeInTheDocument();
    jest.restoreAllMocks();
  });

  it('shows generic error toast for non-409 errors', async () => {
    const svc = getService();
    jest.spyOn(axios, 'isAxiosError').mockReturnValue(false);
    svc.archive.mockRejectedValueOnce(new Error('Network error'));

    render(<ReferenceDataPage />);
    await waitFor(() => screen.getByText('LPC'));

    const [firstDelete] = screen.getAllByRole('button', { name: /^delete$/i });
    fireEvent.click(firstDelete!);

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error', title: 'Error' }),
      );
    });

    jest.restoreAllMocks();
  });

  // ── Per-item loading state ────────────────────────────────────────────────

  it('shows loading state on the clicked Delete button while request is in flight', async () => {
    const svc = getService();
    // Keep the request pending long enough to inspect loading state
    let resolveArchive!: () => void;
    svc.archive.mockReturnValueOnce(
      new Promise<{ data: object }>((res) => {
        resolveArchive = () => res({ data: {} });
      }),
    );

    render(<ReferenceDataPage />);
    await waitFor(() => screen.getByText('LPC'));

    const [firstDelete] = screen.getAllByRole('button', { name: /^delete$/i });
    fireEvent.click(firstDelete!);

    // Button becomes disabled / loading while pending
    await waitFor(() => {
      expect(firstDelete).toBeDisabled();
    });

    resolveArchive();
    await waitFor(() => {
      expect(screen.queryByText('LPC')).not.toBeInTheDocument();
    });
  });

  // ── Active toggle (regression guard) ─────────────────────────────────────

  it('Active toggle works independently of the delete feature', async () => {
    const svc = getService();
    svc.update.mockResolvedValue({ data: { data: {} } });

    render(<ReferenceDataPage />);
    await waitFor(() => screen.getByText('LPC'));

    // LPC is active — clicking its checkbox deactivates it
    const checkboxes = screen.getAllByRole('checkbox', { name: /active|inactive/i });
    fireEvent.click(checkboxes[0]!);

    await waitFor(() => {
      expect(svc.update).toHaveBeenCalledWith('ri-1', { isActive: false });
    });
  });
});
