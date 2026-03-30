/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
// REASON: Jest module mocking requires casting typed store/router mocks to unknown intermediaries
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LoginPage from '@/app/(auth)/login/page';
import { useAuthStore } from '@/stores/auth-store';

// ── Mocks ─────────────────────────────────────────────────────────────────────

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({ push: mockPush, replace: mockReplace })),
  useSearchParams: jest.fn(() => mockSearchParams),
  usePathname: jest.fn(() => '/login'),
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

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock & { getState: jest.Mock };

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildStore(overrides: Record<string, unknown> = {}) {
  const login = jest.fn();
  const clearError = jest.fn();
  const store = {
    isLoading: false,
    error: null,
    isAuthenticated: false,
    firstLoginRequired: false,
    loginAttempts: 0,
    user: null,
    login,
    clearError,
    ...overrides,
  };
  mockedUseAuthStore.mockReturnValue(store);
  mockedUseAuthStore.getState = jest.fn(() => store);
  return { login, clearError };
}

function fillForm(email = 'admin@test.com', password = 'Pass@123!') {
  fireEvent.change(screen.getByPlaceholderText(/you@company\.com/i), {
    target: { value: email },
  });
  fireEvent.change(screen.getByPlaceholderText(/enter your password/i), {
    target: { value: password },
  });
}

function submitForm() {
  const form = screen.getByRole('button', { name: /sign in/i }).closest('form');
  if (!form) throw new Error('Login form not found in DOM');
  fireEvent.submit(form);
}

// ── Tests ─────────────────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
  mockSearchParams = new URLSearchParams();
});

describe('LoginPage', () => {
  // ── Rendering ────────────────────────────────────────────────────────────────

  describe('initial render', () => {
    it('shows PowerVision branding (logo image)', () => {
      buildStore();
      render(<LoginPage />);
      expect(screen.getByAltText('PowerVision EAP')).toBeInTheDocument();
    });

    it('renders email and password fields', () => {
      buildStore();
      render(<LoginPage />);
      expect(screen.getByPlaceholderText(/you@company\.com/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/enter your password/i)).toBeInTheDocument();
    });

    it('TC-5.5 — no Remember Me / Keep Me Signed In option', () => {
      buildStore();
      render(<LoginPage />);
      expect(screen.queryByLabelText(/remember me/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/keep me signed in/i)).not.toBeInTheDocument();
    });

    it('TC-3.1 — Forgot Password link is visible', () => {
      buildStore();
      render(<LoginPage />);
      const link = screen.getByRole('link', { name: /forgot password/i });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', '/forgot-password');
    });
  });

  // ── TC-1.1: Submit disabled until both fields filled ─────────────────────────

  describe('TC-1.1 — Sign In button disabled while submitting', () => {
    it('Sign In button is enabled on initial render', () => {
      buildStore();
      render(<LoginPage />);
      // When not loading, button shows "Sign In"
      expect(screen.getByRole('button', { name: /sign in/i })).not.toBeDisabled();
    });

    it('Sign In button is disabled when isLoading is true', () => {
      buildStore({ isLoading: true });
      render(<LoginPage />);
      // Target the loading text precisely so the test fails if the loading-text prop is removed
      expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled();
    });
  });

  // ── TC-1.2: Email format validation ──────────────────────────────────────────

  describe('TC-1.2 — email field accepts email format only', () => {
    it('shows validation error for non-email input on submit', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(false);
      render(<LoginPage />);
      fillForm('not-an-email', 'Pass@123!');
      submitForm();
      await waitFor(() =>
        expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument(),
      );
      expect(login).not.toHaveBeenCalled();
    });

    it('rejects email longer than 255 characters before calling login', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(false);
      render(<LoginPage />);
      // 248 'a's + '@test.com' = 257 chars — valid format but exceeds max length
      fillForm('a'.repeat(248) + '@test.com', 'Pass@123!');
      submitForm();
      await waitFor(() =>
        expect(screen.getByText(/email address is too long/i)).toBeInTheDocument(),
      );
      expect(login).not.toHaveBeenCalled();
    });

    it('rejects subaddress (+tag) on non-powervisioneap.com domains', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(false);
      render(<LoginPage />);
      fillForm('user+tag@gmail.com', 'Pass@123!');
      submitForm();
      await waitFor(() =>
        expect(screen.getByText(/sub-addressing \(\+\) is only permitted/i)).toBeInTheDocument(),
      );
      expect(login).not.toHaveBeenCalled();
    });

    it('accepts subaddress (+tag) on @powervisioneap.com domain', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(false);
      render(<LoginPage />);
      fillForm('admin+tag@powervisioneap.com', 'Pass@123!');
      submitForm();
      await waitFor(() =>
        expect(login).toHaveBeenCalledWith('admin+tag@powervisioneap.com', 'Pass@123!'),
      );
      expect(screen.queryByText(/sub-addressing/i)).not.toBeInTheDocument();
    });
  });

  // ── Password length validation ────────────────────────────────────────────────

  describe('password length validation', () => {
    it('shows required error when password is empty', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(false);
      render(<LoginPage />);
      fillForm('user@test.com', '');
      submitForm();
      await waitFor(() =>
        expect(screen.getByText(/a password is required to proceed/i)).toBeInTheDocument(),
      );
      expect(login).not.toHaveBeenCalled();
    });

    it('shows min-length error when password is fewer than 8 characters', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(false);
      render(<LoginPage />);
      fillForm('user@test.com', 'short1!');
      submitForm();
      await waitFor(() =>
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument(),
      );
      expect(login).not.toHaveBeenCalled();
    });

    it('shows max-length error when password exceeds 128 characters', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(false);
      render(<LoginPage />);
      fillForm('user@test.com', 'a'.repeat(129));
      submitForm();
      await waitFor(() =>
        expect(screen.getByText(/password must be 128 characters or fewer/i)).toBeInTheDocument(),
      );
      expect(login).not.toHaveBeenCalled();
    });

    it('exactly 8-character password passes validation (lower boundary)', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(false);
      render(<LoginPage />);
      fillForm('user@test.com', '12345678');
      submitForm();
      await waitFor(() => expect(login).toHaveBeenCalledWith('user@test.com', '12345678'));
      expect(screen.queryByText(/password must be at least 8 characters/i)).not.toBeInTheDocument();
    });

    it('exactly 128-character password passes validation (upper boundary)', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(false);
      render(<LoginPage />);
      fillForm('user@test.com', 'a'.repeat(128));
      submitForm();
      await waitFor(() => expect(login).toHaveBeenCalledWith('user@test.com', 'a'.repeat(128)));
      expect(
        screen.queryByText(/password must be 128 characters or fewer/i),
      ).not.toBeInTheDocument();
    });
  });

  // ── TC-1.3: Wrong credentials error ──────────────────────────────────────────

  describe('TC-1.3 — wrong credentials show generic error', () => {
    it('renders the error message from the store', () => {
      buildStore({ error: 'Invalid email or password' });
      render(<LoginPage />);
      expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
    });

    it('calls login with the entered credentials on submit', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(false);
      render(<LoginPage />);
      fillForm('user@test.com', 'WrongPass1!');
      submitForm();
      await waitFor(() => expect(login).toHaveBeenCalledWith('user@test.com', 'WrongPass1!'));
    });
  });

  // ── TC-1.4: Successful login navigates to /otp ────────────────────────────────

  describe('TC-1.4 — valid credentials redirect to OTP then dashboard', () => {
    it('navigates to /otp when login returns OTP required', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(true);
      mockedUseAuthStore.getState = jest.fn(() => ({
        otpRequired: true,
        firstLoginRequired: false,
        isAuthenticated: false,
        user: null,
      }));
      render(<LoginPage />);
      fillForm();
      submitForm();
      await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/otp'));
    });

    it('navigates to /set-password for first-login users', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(true);
      mockedUseAuthStore.getState = jest.fn(() => ({
        otpRequired: false,
        firstLoginRequired: true,
        isAuthenticated: false,
        user: null,
      }));
      render(<LoginPage />);
      fillForm();
      submitForm();
      await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/set-password'));
    });

    it('navigates to role default path when OTP is not required and user is authenticated', async () => {
      const { login } = buildStore();
      login.mockResolvedValue(true);
      mockedUseAuthStore.getState = jest.fn(() => ({
        otpRequired: false,
        firstLoginRequired: false,
        isAuthenticated: true,
        user: { role: 'admin' },
      }));
      render(<LoginPage />);
      fillForm();
      submitForm();
      await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/dashboard'));
    });
  });

  // ── TC-1.6: Password show/hide toggle ────────────────────────────────────────

  describe('TC-1.6 — password show/hide toggle', () => {
    it('password field is hidden (type=password) by default', () => {
      buildStore();
      render(<LoginPage />);
      const passwordInput = screen.getByPlaceholderText(/enter your password/i);
      expect(passwordInput).toHaveAttribute('type', 'password');
    });

    it('clicking Show password reveals the password (type=text)', () => {
      buildStore();
      render(<LoginPage />);
      const toggleBtn = screen.getByRole('button', { name: /show password/i });
      fireEvent.click(toggleBtn);
      expect(screen.getByPlaceholderText(/enter your password/i)).toHaveAttribute('type', 'text');
    });

    it('clicking Hide password conceals the password again (type=password)', () => {
      buildStore();
      render(<LoginPage />);
      const toggleBtn = screen.getByRole('button', { name: /show password/i });
      fireEvent.click(toggleBtn); // reveal
      fireEvent.click(screen.getByRole('button', { name: /hide password/i })); // hide
      expect(screen.getByPlaceholderText(/enter your password/i)).toHaveAttribute(
        'type',
        'password',
      );
    });
  });

  // ── TC-8.1: Lockout warning after 3 failed attempts ──────────────────────────

  describe('TC-8.1 — warning banner after 3 failed login attempts', () => {
    it('does NOT show the lockout warning with fewer than 3 attempts', () => {
      buildStore({ loginAttempts: 2 });
      render(<LoginPage />);
      expect(screen.queryByText(/too many failed attempts/i)).not.toBeInTheDocument();
    });

    it('shows warning banner with remaining-attempt count after 3rd failure', () => {
      buildStore({ loginAttempts: 3 });
      render(<LoginPage />);
      expect(screen.getByText(/too many failed attempts/i)).toBeInTheDocument();
      expect(screen.getByText(/2 attempts remaining/i)).toBeInTheDocument();
    });

    it('shows "1 attempt remaining" at 4 failed attempts', () => {
      buildStore({ loginAttempts: 4 });
      render(<LoginPage />);
      expect(screen.getByText(/1 attempt remaining/i)).toBeInTheDocument();
    });

    it('shows account locked message at 5 failed attempts', () => {
      buildStore({ loginAttempts: 5 });
      render(<LoginPage />);
      expect(screen.getByText(/temporarily locked for 15 minutes/i)).toBeInTheDocument();
    });
  });

  // ── TC-9.3: Session expired banner ───────────────────────────────────────────

  describe('TC-9.3 — session expired message when redirected from expired session', () => {
    it('shows "Session expired" banner when ?session=expired is in URL', () => {
      mockSearchParams = new URLSearchParams('session=expired');
      buildStore();
      render(<LoginPage />);
      expect(screen.getByText(/session expired/i)).toBeInTheDocument();
      expect(screen.getByText(/please sign in again to continue/i)).toBeInTheDocument();
    });

    it('does NOT show session expired banner without ?session=expired', () => {
      buildStore();
      render(<LoginPage />);
      expect(screen.queryByText(/session expired/i)).not.toBeInTheDocument();
    });

    it('shows "Signed out successfully" banner when ?loggedout=true', () => {
      mockSearchParams = new URLSearchParams('loggedout=true');
      buildStore();
      render(<LoginPage />);
      expect(screen.getByText(/signed out successfully/i)).toBeInTheDocument();
    });
  });

  // ── TC-9.4: Account deactivated banner ────────────────────────────────────────

  describe('TC-9.4 — account deactivated banner when redirected after admin deactivation', () => {
    it('shows "Account deactivated" banner when ?session=deactivated is in URL', () => {
      mockSearchParams = new URLSearchParams('session=deactivated');
      buildStore();
      render(<LoginPage />);
      expect(screen.getByText(/account deactivated/i)).toBeInTheDocument();
      expect(
        screen.getByText(/please contact your administrator for assistance/i),
      ).toBeInTheDocument();
    });

    it('does NOT show deactivated banner without ?session=deactivated', () => {
      buildStore();
      render(<LoginPage />);
      expect(screen.queryByText(/account deactivated/i)).not.toBeInTheDocument();
    });

    it('does NOT suggest signing in again on deactivation banner', () => {
      mockSearchParams = new URLSearchParams('session=deactivated');
      buildStore();
      render(<LoginPage />);
      // The deactivated banner must NOT contain "sign in again" — the user can't.
      const banner = screen.getByText(/account deactivated/i).closest('div');
      expect(banner?.textContent).not.toMatch(/sign in again/i);
    });
  });

  // ── TC-9.5: Deactivation error overrides lockout warning ─────────────────────

  describe('TC-9.5 — deactivation error always visible, never masked by lockout banner', () => {
    it('shows deactivation error instead of lockout warning at 3+ failed attempts', () => {
      buildStore({
        loginAttempts: 4,
        error: 'Your account has been deactivated. Please contact your administrator.',
      });
      render(<LoginPage />);
      // Deactivation error must be visible
      expect(screen.getByText(/been deactivated/i)).toBeInTheDocument();
      // Lockout warning must be suppressed
      expect(screen.queryByText(/too many failed attempts/i)).not.toBeInTheDocument();
    });

    it('still shows lockout warning for non-deactivation errors at 3+ attempts', () => {
      buildStore({
        loginAttempts: 3,
        error: 'Invalid email or password',
      });
      render(<LoginPage />);
      expect(screen.getByText(/too many failed attempts/i)).toBeInTheDocument();
      // Non-deactivation error is suppressed by the lockout banner as before
      expect(screen.queryByText(/invalid email or password/i)).not.toBeInTheDocument();
    });
  });

  // ── Redirect when already authenticated ──────────────────────────────────────

  describe('already authenticated redirect', () => {
    it('replaces to /dashboard when already authenticated', async () => {
      buildStore({
        isAuthenticated: true,
        user: { role: 'Super_Admin', isFirstLogin: false },
      });
      render(<LoginPage />);
      await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/dashboard'));
    });

    it('replaces to /set-password when already authenticated as first-login user', async () => {
      buildStore({
        isAuthenticated: true,
        user: { role: 'Super_Admin', isFirstLogin: true },
      });
      render(<LoginPage />);
      await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/set-password'));
    });
  });
});
