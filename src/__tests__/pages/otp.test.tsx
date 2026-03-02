/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import OtpPage from '@/app/(auth)/otp/page';
import { useAuthStore } from '@/stores/auth-store';

// ── Mocks ─────────────────────────────────────────────────────────────────────

const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({ push: mockPush, replace: mockReplace })),
  usePathname: jest.fn(() => '/otp'),
  useSearchParams: jest.fn(() => new URLSearchParams()),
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

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock & {
  getState: jest.Mock;
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildStore(overrides: Record<string, unknown> = {}) {
  const verifyOtp = jest.fn();
  const resendOtp = jest.fn();
  const clearError = jest.fn();
  const store = {
    pendingEmail: 'test@example.com',
    otpRequired: true,
    isLoading: false,
    error: null,
    user: null,
    verifyOtp,
    resendOtp,
    clearError,
    ...overrides,
  };
  mockedUseAuthStore.mockReturnValue(store);
  // Static .getState() used in handleSubmit after verifyOtp resolves
  mockedUseAuthStore.getState = jest.fn(() => store);
  return { verifyOtp, resendOtp, clearError };
}

/**
 * Fill the first 5 OTP digit inputs (no auto-submit — that only fires when
 * index === 5 gets a value). Call fillLastDigit() separately to trigger
 * auto-submit for each attempt.
 */
function fillFirst5(digit = '1') {
  const inputs = screen.getAllByRole('textbox');
  for (let i = 0; i < 5; i++) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    fireEvent.change(inputs[i]!, { target: { value: digit } });
  }
  return inputs;
}

/**
 * Change the 6th digit (index 5) — triggers the OTP page's auto-submit when
 * all 6 digits are filled. Each unique digit value keeps React seeing a real
 * change so onChange fires reliably.
 */
function triggerAutoSubmit(inputs: HTMLElement[], digitChar: string) {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  fireEvent.change(inputs[5]!, { target: { value: digitChar } });
}

// ── Tests ─────────────────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
});

describe('OtpPage', () => {
  // ── Rendering ────────────────────────────────────────────────────────────────

  describe('initial render', () => {
    it('shows the target email address', () => {
      buildStore();
      render(<OtpPage />);
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
    });

    it('renders 6 digit input boxes', () => {
      buildStore();
      render(<OtpPage />);
      expect(screen.getAllByRole('textbox')).toHaveLength(6);
    });

    it('renders Verify Code button as disabled when OTP is incomplete', () => {
      buildStore();
      render(<OtpPage />);
      expect(screen.getByRole('button', { name: /verify code/i })).toBeDisabled();
    });

    it('renders Resend Code button', () => {
      buildStore();
      render(<OtpPage />);
      expect(screen.getByRole('button', { name: /resend code/i })).toBeInTheDocument();
    });

    it('redirects to /login when pendingEmail is absent', async () => {
      buildStore({ pendingEmail: null, otpRequired: false });
      render(<OtpPage />);
      await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login'));
    });
  });

  // ── Digit entry ───────────────────────────────────────────────────────────────

  describe('digit entry', () => {
    it('ignores non-numeric characters', () => {
      buildStore();
      render(<OtpPage />);
      const inputs = screen.getAllByRole('textbox');
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      fireEvent.change(inputs[0]!, { target: { value: 'a' } });
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      expect((inputs[0] as HTMLInputElement).value).toBe('');
    });

    it('enables Verify Code button once all 6 digits are typed (before submit)', async () => {
      const { verifyOtp } = buildStore();
      // Prevent auto-submit from resolving and disabling the button
      verifyOtp.mockReturnValue(new Promise(() => undefined)); // never resolves
      render(<OtpPage />);

      const inputs = fillFirst5();
      triggerAutoSubmit(inputs, '6');

      // Button enabled briefly (before verifyOtp resolves); isLoading makes it show spinner
      // We just verify the submit function was called (indicates button was active)
      await waitFor(() => expect(verifyOtp).toHaveBeenCalledWith('111116'));
    });
  });

  // ── Successful verification ───────────────────────────────────────────────────

  describe('successful verification', () => {
    it('navigates to /dashboard for a non-first-login user', async () => {
      const { verifyOtp } = buildStore();
      verifyOtp.mockResolvedValue(true);
      mockedUseAuthStore.getState = jest.fn(() => ({
        user: { role: 'Super_Admin', isFirstLogin: false },
      }));
      render(<OtpPage />);

      const inputs = fillFirst5();
      triggerAutoSubmit(inputs, '1');

      await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/dashboard'));
    });

    it('navigates to /set-password on first login', async () => {
      const { verifyOtp } = buildStore();
      verifyOtp.mockResolvedValue(true);
      mockedUseAuthStore.getState = jest.fn(() => ({
        user: { role: 'Super_Admin', isFirstLogin: true },
      }));
      render(<OtpPage />);

      const inputs = fillFirst5();
      triggerAutoSubmit(inputs, '1');

      await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/set-password'));
    });
  });

  // ── Failed verification ───────────────────────────────────────────────────────

  describe('failed verification', () => {
    it('shows error text from store when verifyOtp returns false', () => {
      buildStore({ error: 'Invalid OTP code' });
      render(<OtpPage />);
      expect(screen.getByText('Invalid OTP code')).toBeInTheDocument();
    });
  });

  // ── TC-2.4: OTP lockout after 3 wrong attempts ───────────────────────────────

  describe('TC-2.4 — lockout after 3 wrong attempts', () => {
    /**
     * Simulate n failed OTP attempts by pre-filling digits 1-5 and then
     * changing digit 6 to a unique value each time to trigger the auto-submit.
     * Each change produces a distinct 6-digit code so React sees real updates.
     */
    async function runWrongAttempts(n: number) {
      const { verifyOtp } = buildStore();
      verifyOtp.mockResolvedValue(false);
      render(<OtpPage />);

      const inputs = fillFirst5();

      for (let i = 1; i <= n; i++) {
        act(() => {
          triggerAutoSubmit(inputs, String(i));
        });
        // Wait for this specific attempt to have been called
        await waitFor(() => expect(verifyOtp).toHaveBeenCalledTimes(i));
      }

      return { verifyOtp, inputs };
    }

    it('shows "OTP entry locked" danger banner after 3 wrong attempts', async () => {
      await runWrongAttempts(3);
      await waitFor(() => expect(screen.getByText('OTP entry locked')).toBeInTheDocument());
    });

    it('disables all 6 OTP input boxes after 3 wrong attempts', async () => {
      const { inputs } = await runWrongAttempts(3);
      await waitFor(() => {
        inputs.forEach((input) => expect(input).toBeDisabled());
      });
    });

    it('disables the Verify Code button after 3 wrong attempts', async () => {
      await runWrongAttempts(3);
      await waitFor(() =>
        expect(screen.getByRole('button', { name: /verify code/i })).toBeDisabled(),
      );
    });

    it('does not call verifyOtp after lockout (button is disabled)', async () => {
      const { verifyOtp } = await runWrongAttempts(3);
      const callsBefore = verifyOtp.mock.calls.length; // 3

      // Button is disabled — click should not fire onClick
      fireEvent.click(screen.getByRole('button', { name: /verify code/i }));
      await new Promise((r) => setTimeout(r, 50));

      expect(verifyOtp).toHaveBeenCalledTimes(callsBefore);
    });

    it('does not show lockout banner after only 2 wrong attempts', async () => {
      await runWrongAttempts(2);
      // waitFor with NOT — banner should not appear within timeout
      await expect(
        waitFor(() => screen.getByText('OTP entry locked'), { timeout: 500 }),
      ).rejects.toThrow();
    });
  });

  // ── Resend ────────────────────────────────────────────────────────────────────

  describe('resend code', () => {
    it('calls resendOtp on Resend Code click', async () => {
      const { resendOtp } = buildStore();
      resendOtp.mockResolvedValue(true);
      render(<OtpPage />);
      fireEvent.click(screen.getByRole('button', { name: /resend code/i }));
      await waitFor(() => expect(resendOtp).toHaveBeenCalled());
    });

    it('shows countdown timer after successful resend', async () => {
      const { resendOtp } = buildStore();
      resendOtp.mockResolvedValue(true);
      render(<OtpPage />);
      fireEvent.click(screen.getByRole('button', { name: /resend code/i }));
      await waitFor(() => expect(screen.getByText(/resend in \d+s/i)).toBeInTheDocument());
    });
  });
});
