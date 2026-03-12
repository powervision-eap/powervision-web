/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SetPasswordPage from '@/app/(auth)/set-password/page';
import { useAuthStore } from '@/stores/auth-store';

// ── Mocks ─────────────────────────────────────────────────────────────────────

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({ replace: mockReplace })),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}));

jest.mock('@/lib/auth', () => ({
  getRoleDefaultPath: jest.fn(() => '/dashboard'),
}));

jest.mock('@/lib/cn', () => ({
  cn: (...classes: string[]) => classes.filter(Boolean).join(' '),
}));

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildStore(overrides: Record<string, unknown> = {}) {
  const setInitialPassword = jest.fn();
  const clearError = jest.fn();
  const store = {
    isAuthenticated: false,
    user: null,
    isLoading: false,
    error: null,
    setInitialPassword,
    firstLoginRequired: true,
    clearError,
    ...overrides,
  };
  mockedUseAuthStore.mockReturnValue(store);
  return { setInitialPassword, clearError };
}

const VALID_PASSWORD = 'NewPass@12Strong!';

async function fillForm(password = VALID_PASSWORD, confirm = VALID_PASSWORD) {
  fireEvent.change(screen.getByPlaceholderText(/create a strong password/i), {
    target: { value: password },
  });
  fireEvent.change(screen.getByPlaceholderText(/confirm your new password/i), {
    target: { value: confirm },
  });
  // Wait for RHF async Zod validation only when we expect the form to be valid
  if (password === confirm) {
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /set password & continue/i })).not.toBeDisabled(),
    );
  }
}

// ── Tests ─────────────────────────────────────────────────────────────────────

beforeEach(() => jest.clearAllMocks());

describe('SetPasswordPage', () => {
  // ── TC-4.2: Cannot bypass first-login screen ─────────────────────────────────

  describe('TC-4.2 — redirect guard (cannot bypass)', () => {
    it('redirects to /login when not authenticated AND not in first-login flow', async () => {
      buildStore({ isAuthenticated: false, firstLoginRequired: false });
      render(<SetPasswordPage />);
      await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login'));
    });

    it('does NOT redirect when firstLoginRequired is true', () => {
      buildStore({ firstLoginRequired: true });
      render(<SetPasswordPage />);
      expect(mockReplace).not.toHaveBeenCalledWith('/login');
    });

    it('does NOT redirect when already authenticated in first-login flow', () => {
      buildStore({
        isAuthenticated: true,
        user: { role: 'Super_Admin', isFirstLogin: true },
        firstLoginRequired: false,
      });
      render(<SetPasswordPage />);
      expect(mockReplace).not.toHaveBeenCalledWith('/login');
    });
  });

  // ── TC-4.1: Password change required banner ───────────────────────────────────

  describe('TC-4.1 — first-login forced password change', () => {
    it('shows "Password change required" banner', () => {
      buildStore();
      render(<SetPasswordPage />);
      expect(screen.getByText(/password change required/i)).toBeInTheDocument();
    });

    it('renders Set Your Password heading', () => {
      buildStore();
      render(<SetPasswordPage />);
      expect(screen.getByRole('heading', { name: /set your password/i })).toBeInTheDocument();
    });
  });

  // ── TC-4.3: Live password checklist ──────────────────────────────────────────

  describe('TC-4.3 — live password requirements checklist', () => {
    it('shows all 5 requirement items', () => {
      buildStore();
      render(<SetPasswordPage />);
      expect(screen.getByText(/at least 12 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/one uppercase letter/i)).toBeInTheDocument();
      expect(screen.getByText(/one lowercase letter/i)).toBeInTheDocument();
      expect(screen.getByText(/one number/i)).toBeInTheDocument();
      expect(screen.getByText(/one special character/i)).toBeInTheDocument();
    });
  });

  // ── TC-4.4: Submit disabled until all requirements met ────────────────────────

  describe('TC-4.4 — submit stays disabled until requirements are satisfied', () => {
    it('button is disabled on empty form', () => {
      buildStore();
      render(<SetPasswordPage />);
      expect(screen.getByRole('button', { name: /set password & continue/i })).toBeDisabled();
    });

    it('button stays disabled with a weak password (missing special char)', async () => {
      buildStore();
      render(<SetPasswordPage />);
      // Weak passwords — fillForm will NOT wait for button-enabled because they do match
      // (same value both inputs), so we explicitly check button stays disabled
      fireEvent.change(screen.getByPlaceholderText(/create a strong password/i), {
        target: { value: 'Abcdefgh12345' },
      });
      fireEvent.change(screen.getByPlaceholderText(/confirm your new password/i), {
        target: { value: 'Abcdefgh12345' },
      });
      await new Promise((r) => setTimeout(r, 50)); // allow RHF validation tick
      expect(screen.getByRole('button', { name: /set password & continue/i })).toBeDisabled();
    });

    it('button is enabled when all requirements are met', async () => {
      buildStore();
      render(<SetPasswordPage />);
      await fillForm();
      expect(screen.getByRole('button', { name: /set password & continue/i })).not.toBeDisabled();
    });
  });

  // ── TC-4.5: Mismatched confirm password ───────────────────────────────────────

  describe('TC-4.5 — mismatched confirm password shows error', () => {
    it('shows "Passwords do not match" error when confirm does not match', async () => {
      buildStore();
      render(<SetPasswordPage />);
      // Mismatching passwords — submit form element directly to trigger validation
      fireEvent.change(screen.getByPlaceholderText(/create a strong password/i), {
        target: { value: VALID_PASSWORD },
      });
      fireEvent.change(screen.getByPlaceholderText(/confirm your new password/i), {
        target: { value: 'Different@Pass99!' },
      });
      fireEvent.submit(screen.getByPlaceholderText(/create a strong password/i).closest('form')!);
      await waitFor(() =>
        expect(screen.getByText(/passwords you entered do not match/i)).toBeInTheDocument(),
      );
    });
  });

  // ── Successful submission ─────────────────────────────────────────────────────

  describe('successful password set', () => {
    it('calls setInitialPassword with the entered password', async () => {
      const { setInitialPassword } = buildStore();
      setInitialPassword.mockResolvedValue(true);
      render(<SetPasswordPage />);
      await fillForm();
      fireEvent.click(screen.getByRole('button', { name: /set password & continue/i }));
      await waitFor(() => expect(setInitialPassword).toHaveBeenCalledWith(VALID_PASSWORD));
    });

    it('navigates to /dashboard after successful password set', async () => {
      const { setInitialPassword } = buildStore();
      setInitialPassword.mockResolvedValue(true);
      render(<SetPasswordPage />);
      await fillForm();
      fireEvent.click(screen.getByRole('button', { name: /set password & continue/i }));
      await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/dashboard'));
    });
  });

  // ── Error display ─────────────────────────────────────────────────────────────

  describe('error display (TC-4.6 frontend aspect)', () => {
    it('shows error text when setInitialPassword returns an error', () => {
      buildStore({ error: 'This password was recently used. Please choose a different password.' });
      render(<SetPasswordPage />);
      expect(screen.getByText(/this password was recently used/i)).toBeInTheDocument();
    });
  });
});
