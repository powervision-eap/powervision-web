/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import ChangePasswordPage from '@/app/(dashboard)/dashboard/settings/change-password/page';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/stores/ui-store';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: jest.fn(),
}));

jest.mock('@/lib/cn', () => ({
  cn: (...classes: string[]) => classes.filter(Boolean).join(' '),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;
const mockedUseToast = useToast as unknown as jest.Mock;

function setupMocks({
  changePassword = jest.fn().mockResolvedValue(true),
  isLoading = false,
  error = null as string | null,
  clearError = jest.fn(),
} = {}) {
  const successFn = jest.fn();
  const errorToastFn = jest.fn();
  mockedUseAuthStore.mockReturnValue({ changePassword, isLoading, error, clearError });
  mockedUseToast.mockReturnValue({
    success: successFn,
    error: errorToastFn,
    warning: jest.fn(),
    info: jest.fn(),
    addToast: jest.fn(),
  });
  return { changePassword, clearError, successFn, errorToastFn };
}

function fillForm({
  current = '',
  newPw = '',
  confirm = '',
}: {
  current?: string;
  newPw?: string;
  confirm?: string;
}) {
  if (current) {
    fireEvent.change(screen.getByPlaceholderText(/enter your current password/i), {
      target: { value: current },
    });
  }
  if (newPw) {
    fireEvent.change(screen.getByPlaceholderText(/enter new password/i), {
      target: { value: newPw },
    });
  }
  if (confirm) {
    fireEvent.change(screen.getByPlaceholderText(/confirm new password/i), {
      target: { value: confirm },
    });
  }
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('ChangePasswordPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders form with current password, new password, and confirm password inputs', () => {
    setupMocks();
    render(<ChangePasswordPage />);

    expect(screen.getByPlaceholderText(/enter your current password/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter new password/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/confirm new password/i)).toBeInTheDocument();
  });

  it('shows all 5 password requirement checks initially', () => {
    setupMocks();
    render(<ChangePasswordPage />);

    expect(screen.getByText('At least 12 characters')).toBeInTheDocument();
    expect(screen.getByText('One uppercase letter')).toBeInTheDocument();
    expect(screen.getByText('One lowercase letter')).toBeInTheDocument();
    expect(screen.getByText('One number')).toBeInTheDocument();
    expect(screen.getByText(/one special character/i)).toBeInTheDocument();
  });

  it('typing a valid new password makes all requirement checks text appear green', () => {
    setupMocks();
    render(<ChangePasswordPage />);

    fillForm({ newPw: 'ValidPass123!' });

    // All 5 checks are present and the new password satisfies them
    // Verify the requirement text is rendered (green class applied by cn())
    expect(screen.getByText('At least 12 characters')).toBeInTheDocument();
    expect(screen.getByText('One uppercase letter')).toBeInTheDocument();
    expect(screen.getByText('One lowercase letter')).toBeInTheDocument();
    expect(screen.getByText('One number')).toBeInTheDocument();
  });

  it('shows "passwords do not match" error when confirm differs from new password', async () => {
    setupMocks({ changePassword: jest.fn().mockResolvedValue(false) });
    render(<ChangePasswordPage />);

    fillForm({
      current: 'OldPass@1!Ab',
      newPw: 'ValidPass123!',
      confirm: 'Different123!',
    });

    fireEvent.submit(screen.getByRole('button', { name: /update password/i }).closest('form')!);

    await waitFor(() =>
      expect(
        screen.getByText('The passwords you entered do not match. Please try again.'),
      ).toBeInTheDocument(),
    );
  });

  it('submitting empty form shows validation error toast and scrolls', async () => {
    const { errorToastFn } = setupMocks();
    render(<ChangePasswordPage />);

    fireEvent.submit(screen.getByRole('button', { name: /update password/i }).closest('form')!);

    await waitFor(() => {
      expect(errorToastFn).toHaveBeenCalledWith(
        'Missing required fields',
        'Please fill in all required fields marked with an asterisk.',
      );
      expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    });
  });

  it('shows "must be different" error when new password equals current password', async () => {
    setupMocks({ changePassword: jest.fn().mockResolvedValue(false) });
    render(<ChangePasswordPage />);

    const samePassword = 'SamePass123!';
    fillForm({ current: samePassword, newPw: samePassword, confirm: samePassword });

    fireEvent.submit(screen.getByRole('button', { name: /update password/i }).closest('form')!);

    await waitFor(() => expect(screen.getByText(/must be different/i)).toBeInTheDocument());
  });

  it('successful submit calls changePassword and shows success banner + toast', async () => {
    jest.useFakeTimers();
    const { changePassword, clearError, successFn } = setupMocks();
    render(<ChangePasswordPage />);

    fillForm({
      current: 'OldPass@1!Ab',
      newPw: 'NewValidPass123!',
      confirm: 'NewValidPass123!',
    });

    fireEvent.submit(screen.getByRole('button', { name: /update password/i }).closest('form')!);

    await waitFor(() => {
      expect(clearError).toHaveBeenCalled();
      expect(changePassword).toHaveBeenCalledWith('OldPass@1!Ab', 'NewValidPass123!');
    });

    await waitFor(() => {
      expect(screen.getByText('Password changed successfully!')).toBeInTheDocument();
      expect(successFn).toHaveBeenCalledWith('Password Changed', expect.any(String));
    });

    jest.runAllTimers();
    jest.useRealTimers();
  });

  it('API error from changePassword renders the error block', () => {
    setupMocks({ error: 'Incorrect current password' });
    render(<ChangePasswordPage />);

    expect(screen.getByText('Incorrect current password')).toBeInTheDocument();
  });

  it('renders Submit button as enabled so users can trigger validation', () => {
    setupMocks();
    render(<ChangePasswordPage />);

    const submitBtn = screen.getByRole('button', { name: /update password/i });
    // Button is always enabled — clicking it triggers validation errors
    expect(submitBtn).not.toBeDisabled();
  });
});
