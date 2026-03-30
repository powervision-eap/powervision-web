/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import AuditLogsPage from '@/app/(dashboard)/dashboard/settings/audit-logs/page';
import { auditLogsService, type AuditLog } from '@/lib/services';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/stores/ui-store';
import { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/lib/services', () => ({
  auditLogsService: {
    list: jest.fn(),
  },
}));

const mockReplace = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({ replace: mockReplace })),
  usePathname: jest.fn(() => '/dashboard/settings/audit-logs'),
}));

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: jest.fn(),
}));

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
  getErrorMessage: jest.fn((err: unknown) => (err instanceof Error ? err.message : 'An error')),
}));

const mockList = (auditLogsService as unknown as { list: jest.Mock }).list;
const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;
const mockedUseToast = useToast as unknown as jest.Mock;

// ── Fixtures ──────────────────────────────────────────────────────────────────

function makeLog(id: string, action = 'LOGIN') {
  return {
    id,
    userId: 'user-1',
    userName: 'John Doe',
    action,
    resourceType: 'user',
    resourceId: id,
    details: { oldValue: null, newValue: { email: 'john@test.com' } },
    ipAddress: '192.168.1.1',
    userAgent: 'Mozilla/5.0',
    createdAt: '2026-01-01T09:00:00Z',
  };
}

function makePageResponse(
  logs: AuditLog[] = [makeLog('1'), makeLog('2')],
  hasNext = false,
  hasPrev = false,
) {
  return {
    data: {
      data: logs,
      meta: { total: logs.length, page: 1, limit: 20, totalPages: 1, hasNext, hasPrev },
    },
  };
}

function setupAuthStore(role: string) {
  const isAdmin = ['Super_Admin', 'InformationSystems_Admin', 'SystemsMaintenance_Admin'].includes(
    role,
  );
  mockedUseAuthStore.mockReturnValue({
    isAuthenticated: true,
    isLoading: false,
    user: {
      id: 'u1',
      role,
      roleEntity: { adminAccess: isAdmin, cmsAccess: true, mobileAccess: false },
    },
    can: jest.fn().mockReturnValue(false),
  });
}

function setupToast() {
  const addToast = jest.fn();
  mockedUseToast.mockReturnValue({ addToast, success: jest.fn(), warning: jest.fn() });
  return { addToast };
}

/** Await the page heading (h1) to appear — confirms data loaded and PermissionGuard passed */
async function waitForPageLoaded() {
  await waitFor(() =>
    expect(screen.getByRole('heading', { level: 1, name: 'Audit Logs' })).toBeInTheDocument(),
  );
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('AuditLogsPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders loading skeleton initially', () => {
    setupAuthStore('Super_Admin');
    setupToast();
    mockList.mockReturnValue(new Promise(() => {}));
    render(<AuditLogsPage />);

    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('redirects to /dashboard/settings for non-admin role (EAPCounseling_Manager)', async () => {
    setupAuthStore('EAPCounseling_Manager');
    setupToast();
    mockList.mockResolvedValue(makePageResponse());

    render(<AuditLogsPage />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/dashboard/settings'));
  });

  it('redirects to /dashboard/settings for Regular_User', async () => {
    setupAuthStore('Regular_User');
    setupToast();
    mockList.mockResolvedValue(makePageResponse());

    render(<AuditLogsPage />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/dashboard/settings'));
  });

  it('renders audit logs table for Super_Admin', async () => {
    setupAuthStore('Super_Admin');
    setupToast();
    mockList.mockResolvedValue(makePageResponse([makeLog('1', 'LOGIN'), makeLog('2', 'CREATE')]));

    render(<AuditLogsPage />);

    await waitForPageLoaded();
    expect(screen.getAllByText('John Doe').length).toBeGreaterThanOrEqual(1);
    // Login and Create badges are rendered (use getAllByText to avoid ambiguity with dropdown options)
    expect(screen.getAllByText('Login').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Create').length).toBeGreaterThanOrEqual(1);
  });

  it('renders audit logs table for InformationSystems_Admin', async () => {
    setupAuthStore('InformationSystems_Admin');
    setupToast();
    mockList.mockResolvedValue(makePageResponse());

    render(<AuditLogsPage />);

    await waitForPageLoaded();
    expect(screen.getAllByText('John Doe').length).toBeGreaterThanOrEqual(1);
  });

  it('renders audit logs table for SystemsMaintenance_Admin', async () => {
    setupAuthStore('SystemsMaintenance_Admin');
    setupToast();
    mockList.mockResolvedValue(makePageResponse());

    render(<AuditLogsPage />);

    await waitForPageLoaded();
  });

  it('action filter dropdown triggers re-fetch when changed', async () => {
    setupAuthStore('Super_Admin');
    setupToast();
    mockList.mockResolvedValue(makePageResponse());

    render(<AuditLogsPage />);
    await waitForPageLoaded();

    const actionSelect = screen.getAllByRole('combobox')[0]!;
    fireEvent.change(actionSelect, { target: { value: 'CREATE' } });

    await waitFor(() => expect(mockList).toHaveBeenCalledTimes(2));
    const lastCall = mockList.mock.calls[1][0] as Record<string, unknown>;
    expect(lastCall.action).toBe('CREATE');
  });

  it('date range filter triggers re-fetch with dateFrom/dateTo params', async () => {
    setupAuthStore('Super_Admin');
    setupToast();
    mockList.mockResolvedValue(makePageResponse());

    render(<AuditLogsPage />);
    await waitForPageLoaded();

    const dateSelect = screen.getAllByRole('combobox')[1]!;
    fireEvent.change(dateSelect, { target: { value: 'today' } });

    await waitFor(() => expect(mockList).toHaveBeenCalledTimes(2));
    const lastCall = mockList.mock.calls[1][0] as Record<string, unknown>;
    expect(lastCall.dateFrom).toBeDefined();
    expect(lastCall.dateTo).toBeDefined();
  });

  it('CSV export fetches all entries (not just current page) and downloads CSV', async () => {
    setupAuthStore('Super_Admin');
    const { addToast } = setupToast();

    // Page load: 2 logs visible, but 64 total entries exist
    const pageLogs = [makeLog('1', 'LOGIN'), makeLog('2', 'LOGOUT')];
    mockList
      .mockResolvedValueOnce({
        data: {
          data: pageLogs,
          meta: { total: 64, page: 1, limit: 20, totalPages: 4, hasNext: true, hasPrev: false },
        },
      })
      // Export call: returns all 64 entries (simulated with 3 logs for test brevity)
      .mockResolvedValueOnce({
        data: {
          data: [makeLog('1'), makeLog('2'), makeLog('3')],
          meta: { total: 64, page: 1, limit: 64, totalPages: 1, hasNext: false, hasPrev: false },
        },
      });

    const createObjectURL = jest.fn().mockReturnValue('blob:mock-url');
    const origCreateObjectURL = (URL as typeof URL & { createObjectURL?: unknown }).createObjectURL;
    (URL as typeof URL & { createObjectURL: jest.Mock }).createObjectURL = createObjectURL;

    render(<AuditLogsPage />);
    await waitForPageLoaded();

    const exportBtn = screen.getByRole('button', { name: /export logs/i });
    fireEvent.click(exportBtn);

    // Wait for the async export handler to complete
    await waitFor(() => expect(createObjectURL).toHaveBeenCalled());

    // Export call must request ALL entries (limit = totalEntries = 64), not just page size
    const exportCall = mockList.mock.calls[1][0] as Record<string, unknown>;
    expect(exportCall.limit).toBe(64);
    expect(exportCall.page).toBe(1);

    // Success toast — no "partial export" warning
    expect(addToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'success', title: 'Export completed' }),
    );
    expect(addToast).not.toHaveBeenCalledWith(expect.objectContaining({ title: 'Partial export' }));

    // Restore
    (URL as typeof URL & { createObjectURL: unknown }).createObjectURL = origCreateObjectURL;
  });

  it('Next pagination button calls list with page=2', async () => {
    setupAuthStore('Super_Admin');
    setupToast();
    mockList
      .mockResolvedValueOnce(makePageResponse([makeLog('1')], true, false))
      .mockResolvedValue(makePageResponse([makeLog('2')], false, true));

    render(<AuditLogsPage />);
    await waitForPageLoaded();

    const nextBtn = screen.getByRole('button', { name: /next/i });
    await waitFor(() => expect(nextBtn).not.toBeDisabled());
    fireEvent.click(nextBtn);

    await waitFor(() => expect(mockList).toHaveBeenCalledTimes(2));
    const secondCall = mockList.mock.calls[1][0] as Record<string, unknown>;
    expect(secondCall.page).toBe(2);
  });

  it('error state renders error message and "Try Again" button', async () => {
    setupAuthStore('Super_Admin');
    setupToast();
    mockList.mockRejectedValue(new Error('Network error'));
    (getErrorMessage as jest.Mock).mockReturnValue('Network error');

    render(<AuditLogsPage />);

    await waitFor(() => expect(screen.getByText('Network error')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('click on row opens detail modal', async () => {
    setupAuthStore('Super_Admin');
    setupToast();
    const logWithDetails: AuditLog = {
      ...makeLog('1', 'UPDATE'),
      details: { oldValue: { key: 'old' }, newValue: { key: 'new' } },
    };
    mockList.mockResolvedValue(makePageResponse([logWithDetails]));

    render(<AuditLogsPage />);
    await waitForPageLoaded();

    const rows = document.querySelectorAll('tbody tr');
    expect(rows.length).toBeGreaterThan(0);
    fireEvent.click(rows[0]!);

    await waitFor(() => expect(screen.getByText('Audit Log Details')).toBeInTheDocument());
    expect(screen.getByText(/Full details for this audit log entry/i)).toBeInTheDocument();
    // Verify JSON content from oldValue/newValue is rendered in the modal
    expect(screen.getAllByText(/"key"/).length).toBeGreaterThan(0);
  });

  it('detail modal shows full JSON details without truncation', async () => {
    setupAuthStore('Super_Admin');
    setupToast();
    const longUserAgent =
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
    const logWithLongDetails: AuditLog = {
      ...makeLog('1', 'UPDATE'),
      userAgent: longUserAgent,
      details: {
        oldValue: { email: 'old@example.com', firstName: 'OldFirst', lastName: 'OldLast' },
        newValue: { email: 'new@example.com', firstName: 'NewFirst', lastName: 'NewLast' },
      },
    };
    mockList.mockResolvedValue(makePageResponse([logWithLongDetails]));

    render(<AuditLogsPage />);
    await waitForPageLoaded();

    const rows = document.querySelectorAll('tbody tr');
    fireEvent.click(rows[0]!);

    await waitFor(() => expect(screen.getByText('Audit Log Details')).toBeInTheDocument());

    // Full JSON values must be present (not truncated). Use getAllByText because
    // the table cell also contains the same JSON string via formatAuditDetails.
    expect(screen.getAllByText(/"old@example\.com"/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/"new@example\.com"/).length).toBeGreaterThan(0);

    // userAgent is hidden in the table but visible in the modal
    expect(screen.getByText(longUserAgent)).toBeInTheDocument();
  });

  it('closing detail modal clears selection', async () => {
    setupAuthStore('Super_Admin');
    setupToast();
    const logEntry: AuditLog = {
      ...makeLog('1', 'UPDATE'),
      details: { oldValue: { key: 'old' }, newValue: { key: 'new' } },
    };
    mockList.mockResolvedValue(makePageResponse([logEntry]));

    render(<AuditLogsPage />);
    await waitForPageLoaded();

    // Open modal
    const rows = document.querySelectorAll('tbody tr');
    fireEvent.click(rows[0]!);
    await waitFor(() => expect(screen.getByText('Audit Log Details')).toBeInTheDocument());

    // Close via the dialog close button (accessible as button with sr-only "Close" text)
    const closeBtn = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);

    await waitFor(() => expect(screen.queryByText('Audit Log Details')).not.toBeInTheDocument());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
