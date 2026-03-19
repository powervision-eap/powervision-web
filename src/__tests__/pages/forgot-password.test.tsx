/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ForgotPasswordPage from '@/app/(auth)/forgot-password/page';
import { useAuthStore } from '@/stores/auth-store';

// ── Mocks ─────────────────────────────────────────────────────────────────────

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
  const forgotPassword = jest.fn();
  const clearError = jest.fn();
  const store = {
    isLoading: false,
    error: null,
    forgotPassword,
    clearError,
    ...overrides,
  };
  mockedUseAuthStore.mockReturnValue(store);
  return { forgotPassword, clearError };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

beforeEach(() => jest.clearAllMocks());

describe('ForgotPasswordPage', () => {
  // ── Initial render ────────────────────────────────────────────────────────────

  describe('initial render', () => {
    it('renders the Forgot Password heading', () => {
      buildStore();
      render(<ForgotPasswordPage />);
      expect(screen.getByRole('heading', { name: /forgot password/i })).toBeInTheDocument();
    });

    it('renders an email input field', () => {
      buildStore();
      render(<ForgotPasswordPage />);
      expect(screen.getByPlaceholderText(/you@company\.com/i)).toBeInTheDocument();
    });

    it('renders a Back to Sign In link pointing to /login', () => {
      buildStore();
      render(<ForgotPasswordPage />);
      expect(screen.getByRole('link', { name: /back to sign in/i })).toHaveAttribute(
        'href',
        '/login',
      );
    });

    it('Send Reset Link button is enabled so users can trigger validation', () => {
      buildStore();
      render(<ForgotPasswordPage />);
      expect(screen.getByRole('button', { name: /send reset link/i })).not.toBeDisabled();
    });

    it('shows the 1-hour expiry info note', () => {
      buildStore();
      render(<ForgotPasswordPage />);
      expect(screen.getByText(/link will expire in 1 hour/i)).toBeInTheDocument();
    });
  });

  // ── TC-3.2 & TC-3.3: Same confirmation message ────────────────────────────────

  describe('TC-3.2 & TC-3.3 — same confirmation regardless of email existence', () => {
    async function submitEmail(email: string) {
      fireEvent.change(screen.getByPlaceholderText(/you@company\.com/i), {
        target: { value: email },
      });
      // Wait for RHF async Zod validation to mark the form valid & enable the button
      await waitFor(() =>
        expect(screen.getByRole('button', { name: /send reset link/i })).not.toBeDisabled(),
      );
      fireEvent.click(screen.getByRole('button', { name: /send reset link/i }));
    }

    it('shows the confirmation screen after submitting a registered email', async () => {
      const { forgotPassword } = buildStore();
      forgotPassword.mockResolvedValue(undefined);
      render(<ForgotPasswordPage />);

      await submitEmail('known@company.com');

      await waitFor(() =>
        expect(screen.getByRole('heading', { name: /check your email/i })).toBeInTheDocument(),
      );
      expect(
        screen.getByText(
          /if this email address is registered.*a password reset link will be sent/i,
        ),
      ).toBeInTheDocument();
      expect(forgotPassword).toHaveBeenCalledWith('known@company.com');
    });

    it('shows the SAME confirmation screen for an unregistered email (anti-enumeration)', async () => {
      const { forgotPassword } = buildStore();
      forgotPassword.mockResolvedValue(undefined); // backend always returns 200
      render(<ForgotPasswordPage />);

      await submitEmail('nobody@unknown.io');

      await waitFor(() =>
        expect(screen.getByRole('heading', { name: /check your email/i })).toBeInTheDocument(),
      );
      // Exact same message — no "email not found" distinction
      expect(
        screen.getByText(
          /if this email address is registered.*a password reset link will be sent/i,
        ),
      ).toBeInTheDocument();
    });

    it('email validation prevents submit with invalid format', async () => {
      const { forgotPassword } = buildStore();
      render(<ForgotPasswordPage />);

      fireEvent.change(screen.getByPlaceholderText(/you@company\.com/i), {
        target: { value: 'not-an-email' },
      });
      // Button must still be disabled — try clicking it anyway via form submit
      fireEvent.submit(screen.getByRole('button', { name: /send reset link/i }).closest('form')!);

      await waitFor(() =>
        expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument(),
      );
      expect(forgotPassword).not.toHaveBeenCalled();
    });
  });

  // ── Confirmation screen actions ───────────────────────────────────────────────

  describe('confirmation screen', () => {
    async function submitAndShowConfirmation() {
      const fp = jest.fn().mockResolvedValue(undefined);
      mockedUseAuthStore.mockReturnValue({
        isLoading: false,
        error: null,
        forgotPassword: fp,
        clearError: jest.fn(),
      });
      render(<ForgotPasswordPage />);
      fireEvent.change(screen.getByPlaceholderText(/you@company\.com/i), {
        target: { value: 'test@test.com' },
      });
      await waitFor(() =>
        expect(screen.getByRole('button', { name: /send reset link/i })).not.toBeDisabled(),
      );
      fireEvent.click(screen.getByRole('button', { name: /send reset link/i }));
      await waitFor(() =>
        expect(screen.getByRole('heading', { name: /check your email/i })).toBeInTheDocument(),
      );
    }

    it('Try Again button returns to the input form', async () => {
      await submitAndShowConfirmation();
      fireEvent.click(screen.getByRole('button', { name: /try again/i }));
      expect(screen.getByRole('heading', { name: /forgot password/i })).toBeInTheDocument();
    });

    it('Back to Sign In link points to /login', async () => {
      await submitAndShowConfirmation();
      expect(screen.getByRole('link', { name: /back to sign in/i })).toHaveAttribute(
        'href',
        '/login',
      );
    });
  });

  // ── Error state ───────────────────────────────────────────────────────────────

  describe('error display', () => {
    it('shows error text from store when set', () => {
      buildStore({ error: 'Too many requests. Please try again later.' });
      render(<ForgotPasswordPage />);
      expect(screen.getByText('Too many requests. Please try again later.')).toBeInTheDocument();
    });
  });
});
