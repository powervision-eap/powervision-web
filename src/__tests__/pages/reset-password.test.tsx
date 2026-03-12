/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ResetPasswordPage from '@/app/(auth)/reset-password/page';
import { useAuthStore } from '@/stores/auth-store';

// ── Mocks ─────────────────────────────────────────────────────────────────────

const mockReplace = jest.fn();
let mockSearchParams = new URLSearchParams('token=abc123token');

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({ replace: mockReplace })),
  useSearchParams: jest.fn(() => mockSearchParams),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}));

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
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
  const resetPassword = jest.fn();
  const clearError = jest.fn();
  const store = {
    isLoading: false,
    error: null,
    resetPassword,
    clearError,
    ...overrides,
  };
  mockedUseAuthStore.mockReturnValue(store);
  return { resetPassword, clearError };
}

const VALID_PASSWORD = 'NewPass@123Strong!';

async function fillForm(password = VALID_PASSWORD, confirm = VALID_PASSWORD) {
  const inputs = screen.getAllByPlaceholderText(/password/i);
  // inputs[0] = "Enter new password", inputs[1] = "Confirm new password"
  fireEvent.change(inputs[0]!, { target: { value: password } });
  fireEvent.change(inputs[1]!, { target: { value: confirm } });
  // Wait for RHF async Zod validation to complete
  await waitFor(() =>
    expect(screen.getByRole('button', { name: /reset password/i })).not.toBeDisabled(),
  );
}

// ── Tests ─────────────────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
  mockSearchParams = new URLSearchParams('token=abc123token');
});

describe('ResetPasswordPage', () => {
  // ── Initial render ────────────────────────────────────────────────────────────

  describe('initial render (with valid token)', () => {
    it('renders Set New Password heading', () => {
      buildStore();
      render(<ResetPasswordPage />);
      expect(screen.getByRole('heading', { name: /set new password/i })).toBeInTheDocument();
    });

    it('renders new password and confirm password fields', () => {
      buildStore();
      render(<ResetPasswordPage />);
      expect(screen.getByPlaceholderText(/enter new password/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/confirm new password/i)).toBeInTheDocument();
    });

    it('Reset Password button is disabled initially', () => {
      buildStore();
      render(<ResetPasswordPage />);
      expect(screen.getByRole('button', { name: /reset password/i })).toBeDisabled();
    });

    it('renders Back to Sign In link pointing to /login', () => {
      buildStore();
      render(<ResetPasswordPage />);
      expect(screen.getByRole('link', { name: /back to sign in/i })).toHaveAttribute(
        'href',
        '/login',
      );
    });

    it('redirects to /forgot-password when no token is present in the URL', async () => {
      mockSearchParams = new URLSearchParams(); // no token
      buildStore();
      render(<ResetPasswordPage />);
      await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/forgot-password'));
    });
  });

  // ── TC-3.5: Live password requirement checklist ────────────────────────────────

  describe('TC-3.5 — live password requirement checklist', () => {
    it('shows 5 requirement items', () => {
      buildStore();
      render(<ResetPasswordPage />);
      expect(screen.getByText(/at least 12 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/one uppercase letter/i)).toBeInTheDocument();
      expect(screen.getByText(/one lowercase letter/i)).toBeInTheDocument();
      expect(screen.getByText(/one number/i)).toBeInTheDocument();
      expect(screen.getByText(/one special character/i)).toBeInTheDocument();
    });

    it('button stays disabled until all 5 requirements are satisfied', async () => {
      buildStore();
      render(<ResetPasswordPage />);
      // Partial: missing special character
      const inputs = screen.getAllByPlaceholderText(/password/i);
      fireEvent.change(inputs[0]!, { target: { value: 'Abcdefgh1234' } }); // no special char
      fireEvent.change(inputs[1]!, { target: { value: 'Abcdefgh1234' } });
      // Give RHF a chance to validate — button should stay disabled
      await new Promise((r) => setTimeout(r, 50));
      expect(screen.getByRole('button', { name: /reset password/i })).toBeDisabled();
    });

    it('button becomes enabled when all requirements and matching confirm are met', async () => {
      buildStore();
      render(<ResetPasswordPage />);
      await fillForm();
      expect(screen.getByRole('button', { name: /reset password/i })).not.toBeDisabled();
    });
  });

  // ── Password mismatch (TC-4.5 equivalent) ─────────────────────────────────────

  describe('confirm password mismatch', () => {
    it('shows a mismatch error when passwords do not match', async () => {
      buildStore();
      render(<ResetPasswordPage />);
      // Fill both fields with mismatching values; isValid stays false so button stays disabled
      const inputs = screen.getAllByPlaceholderText(/password/i);
      fireEvent.change(inputs[0]!, { target: { value: VALID_PASSWORD } });
      fireEvent.change(inputs[1]!, { target: { value: 'DifferentPass@1!' } });
      // Submit the form element directly to trigger validation errors regardless of button state
      fireEvent.submit(inputs[0]!.closest('form')!);
      await waitFor(() =>
        expect(screen.getByText(/passwords you entered do not match/i)).toBeInTheDocument(),
      );
    });
  });

  // ── TC-3.4: Redirect to /login after successful reset (not auto-logged-in) ─────

  describe('TC-3.4 — redirect to /login after successful reset', () => {
    it('shows success confirmation (not the form) after resetPassword succeeds', async () => {
      const { resetPassword } = buildStore();
      resetPassword.mockResolvedValue(true);
      jest.useFakeTimers();
      render(<ResetPasswordPage />);
      await fillForm();
      fireEvent.click(screen.getByRole('button', { name: /reset password/i }));
      await waitFor(() =>
        expect(screen.getByRole('heading', { name: /password reset/i })).toBeInTheDocument(),
      );
      jest.useRealTimers();
    });

    it('calls resetPassword with the URL token and the new password', async () => {
      const { resetPassword } = buildStore();
      resetPassword.mockResolvedValue(true);
      jest.useFakeTimers();
      render(<ResetPasswordPage />);
      await fillForm();
      fireEvent.click(screen.getByRole('button', { name: /reset password/i }));
      await waitFor(() =>
        expect(resetPassword).toHaveBeenCalledWith('abc123token', VALID_PASSWORD),
      );
      jest.useRealTimers();
    });
  });

  // ── Show / hide password toggles ─────────────────────────────────────────────

  describe('password visibility toggles', () => {
    it('both password fields are hidden by default', () => {
      buildStore();
      render(<ResetPasswordPage />);
      expect(screen.getByPlaceholderText(/enter new password/i)).toHaveAttribute(
        'type',
        'password',
      );
      expect(screen.getByPlaceholderText(/confirm new password/i)).toHaveAttribute(
        'type',
        'password',
      );
    });

    it('Show password toggle reveals the new password field', () => {
      buildStore();
      render(<ResetPasswordPage />);
      const [showBtn] = screen.getAllByRole('button', { name: /show password/i });
      fireEvent.click(showBtn!);
      expect(screen.getByPlaceholderText(/enter new password/i)).toHaveAttribute('type', 'text');
    });
  });

  // ── Error display ─────────────────────────────────────────────────────────────

  describe('error display', () => {
    it('shows error text from store', () => {
      buildStore({ error: 'This reset link has expired.' });
      render(<ResetPasswordPage />);
      expect(screen.getByText('This reset link has expired.')).toBeInTheDocument();
    });
  });
});
