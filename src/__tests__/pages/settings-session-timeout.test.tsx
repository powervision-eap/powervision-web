/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import SessionTimeoutPage from '@/app/(dashboard)/dashboard/settings/security/session-timeout/page';
import { settingsService } from '@/lib/services/settings';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/stores/ui-store';
import { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({ replace: jest.fn() })),
  usePathname: jest.fn(() => '/dashboard/settings/security/session-timeout'),
  useSearchParams: jest.fn(() => new URLSearchParams()),
  useParams: jest.fn(() => ({})),
}));

jest.mock('@/lib/services/settings', () => ({
  settingsService: {
    getSessionTimeout: jest.fn(),
    updateSessionTimeout: jest.fn(),
  },
}));

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: jest.fn(),
}));

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: { get: jest.fn(), patch: jest.fn() },
  getErrorMessage: jest.fn((err: unknown) =>
    err instanceof Error ? err.message : 'An error occurred',
  ),
}));

jest.mock('@/lib/cn', () => ({
  cn: (...classes: string[]) => classes.filter(Boolean).join(' '),
}));

// ── Typed helpers ─────────────────────────────────────────────────────────────

const mockGetSessionTimeout = (settingsService as unknown as { getSessionTimeout: jest.Mock })
  .getSessionTimeout;
const mockUpdateSessionTimeout = (settingsService as unknown as { updateSessionTimeout: jest.Mock })
  .updateSessionTimeout;
const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;
const mockedUseToast = useToast as unknown as jest.Mock;

// ── Common test fixtures ──────────────────────────────────────────────────────

const adminUser = {
  id: 'admin-1',
  email: 'admin@test.com',
  role: 'Super_Admin',
  roleEntity: { adminAccess: true },
};

const regularUser = {
  id: 'user-1',
  email: 'user@test.com',
  role: 'Counselor',
  roleEntity: { adminAccess: false },
};

const defaultConfig = { adminTimeoutMinutes: 15, defaultTimeoutMinutes: 30 };

function setupAdmin(config = defaultConfig) {
  const mockUpdateConfig = jest.fn();
  mockedUseAuthStore.mockReturnValue({
    user: adminUser,
    updateSessionTimeoutConfig: mockUpdateConfig,
  });
  mockedUseToast.mockReturnValue({ addToast: jest.fn() });
  mockGetSessionTimeout.mockResolvedValue({ data: { data: config } });
  return { mockUpdateConfig };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
});

describe('SessionTimeoutPage', () => {
  // ── Rendering & data loading ───────────────────────────────────────────────

  describe('loading and rendering', () => {
    it('shows skeleton while loading', () => {
      setupAdmin();
      // Never resolves during this test
      mockGetSessionTimeout.mockReturnValue(new Promise(() => undefined));

      render(<SessionTimeoutPage />);

      // Skeleton elements visible while loading
      const pulsingEls = document.querySelectorAll('.animate-pulse');
      expect(pulsingEls.length).toBeGreaterThan(0);
    });

    it('renders sliders with fetched config after loading', async () => {
      setupAdmin({ adminTimeoutMinutes: 20, defaultTimeoutMinutes: 45 });

      render(<SessionTimeoutPage />);

      await waitFor(() => {
        expect(screen.getByText('Inactivity Timeout by Role')).toBeInTheDocument();
      });

      // Both labelled slider groups should render
      expect(screen.getByText('Admin Roles')).toBeInTheDocument();
      expect(screen.getByText('All Other Roles')).toBeInTheDocument();
    });

    it('shows error state when API call fails', async () => {
      mockedUseAuthStore.mockReturnValue({
        user: adminUser,
        updateSessionTimeoutConfig: jest.fn(),
      });
      mockedUseToast.mockReturnValue({ addToast: jest.fn() });
      mockGetSessionTimeout.mockRejectedValue(new Error('Network error'));
      (getErrorMessage as jest.Mock).mockReturnValue('Network error');

      render(<SessionTimeoutPage />);

      await waitFor(() => {
        expect(screen.getByText('Network error')).toBeInTheDocument();
      });
    });
  });

  // ── Admin access guard ─────────────────────────────────────────────────────

  describe('access guard', () => {
    it('redirects non-admin user to /dashboard/settings', async () => {
      const mockReplace = jest.fn();
      const { useRouter } = jest.requireMock('next/navigation');
      useRouter.mockReturnValue({ replace: mockReplace });

      mockedUseAuthStore.mockReturnValue({
        user: regularUser,
        updateSessionTimeoutConfig: jest.fn(),
      });
      mockedUseToast.mockReturnValue({ addToast: jest.fn() });

      render(<SessionTimeoutPage />);

      await waitFor(() => {
        expect(mockReplace).toHaveBeenCalledWith('/dashboard/settings');
      });
    });
  });

  // ── Save behaviour ─────────────────────────────────────────────────────────

  describe('save', () => {
    it('Save Changes button is disabled when config is unchanged', async () => {
      setupAdmin();

      render(<SessionTimeoutPage />);

      await waitFor(() => screen.getByText('Admin Roles'));

      // Button says "Saved" and is disabled before any slider change
      const btn = screen.getByRole('button', { name: /saved/i });
      expect(btn).toBeDisabled();
    });

    it('shows success toast and calls updateSessionTimeoutConfig after save', async () => {
      const addToast = jest.fn();
      const { mockUpdateConfig } = setupAdmin();
      mockedUseToast.mockReturnValue({ addToast });
      const updatedConfig = { adminTimeoutMinutes: 20, defaultTimeoutMinutes: 30 };
      mockUpdateSessionTimeout.mockResolvedValue({ data: { data: updatedConfig } });

      render(<SessionTimeoutPage />);
      await waitFor(() => screen.getByText('Admin Roles'));

      // Change admin slider value
      const sliders = screen.getAllByRole('slider');
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      fireEvent.change(sliders[0]!, { target: { value: '20' } });

      // Button becomes "Save Changes"
      const btn = await screen.findByRole('button', { name: /save changes/i });
      fireEvent.click(btn);

      await waitFor(() => {
        expect(mockUpdateSessionTimeout).toHaveBeenCalledWith(
          expect.objectContaining({ adminTimeoutMinutes: 20 }),
        );
        expect(mockUpdateConfig).toHaveBeenCalledWith(20, 30);
        expect(addToast).toHaveBeenCalledWith(expect.objectContaining({ type: 'success' }));
      });
    });

    it('shows error toast when save fails', async () => {
      const addToast = jest.fn();
      setupAdmin();
      mockedUseToast.mockReturnValue({ addToast });
      mockUpdateSessionTimeout.mockRejectedValue(new Error('Forbidden'));
      (getErrorMessage as jest.Mock).mockReturnValue('Forbidden');

      render(<SessionTimeoutPage />);
      await waitFor(() => screen.getByText('Admin Roles'));

      // Change slider so Save button is enabled
      const sliders = screen.getAllByRole('slider');
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      fireEvent.change(sliders[0]!, { target: { value: '20' } });

      const btn = await screen.findByRole('button', { name: /save changes/i });
      fireEvent.click(btn);

      await waitFor(() => {
        expect(addToast).toHaveBeenCalledWith(expect.objectContaining({ type: 'error' }));
      });
    });
  });

  // ── Info / UX copy ─────────────────────────────────────────────────────────

  describe('informational content', () => {
    it('shows the "2 minutes before" warning note', async () => {
      setupAdmin();
      render(<SessionTimeoutPage />);
      await waitFor(() => screen.getByText('Admin Roles'));

      expect(screen.getByText(/2 minutes before/i)).toBeInTheDocument();
    });

    it('shows the 8-hour absolute session limit note', async () => {
      setupAdmin();
      render(<SessionTimeoutPage />);
      await waitFor(() => screen.getByText('Admin Roles'));

      expect(screen.getByText(/8-hour absolute limit/i)).toBeInTheDocument();
    });
  });
});
