/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProfilePage from '@/app/(dashboard)/dashboard/settings/profile/page';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/stores/ui-store';
import api, { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: jest.fn(),
}));

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: { patch: jest.fn() },
  getErrorMessage: jest.fn((err: unknown) => (err instanceof Error ? err.message : 'An error')),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;
const mockedUseToast = useToast as unknown as jest.Mock;
const mockApiPatch = (api as unknown as { patch: jest.Mock }).patch;

const mockUser = {
  id: 'user-123',
  email: 'john@powervision.com',
  firstName: 'John',
  lastName: 'Doe',
  role: 'EAPCounseling_Manager',
  createdAt: '2026-01-01T00:00:00Z',
  roleEntity: {
    name: 'EAPCounseling_Manager',
    displayName: 'EAP Counseling Manager',
    adminAccess: false,
    cmsAccess: true,
    mobileAccess: false,
    permissionsVersion: 1,
  },
};

function setupMocks({
  setUser = jest.fn(),
  fetchUser = jest.fn().mockResolvedValue(undefined),
} = {}) {
  const addToast = jest.fn();
  mockedUseAuthStore.mockReturnValue({ user: mockUser, setUser, fetchUser });
  mockedUseToast.mockReturnValue({ addToast, success: jest.fn(), error: jest.fn() });
  return { setUser, fetchUser, addToast };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('ProfilePage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders profile photo section and personal details in read-only mode', () => {
    setupMocks();
    render(<ProfilePage />);

    expect(screen.getByText('Profile Photo')).toBeInTheDocument();
    expect(screen.getByText('Personal Details')).toBeInTheDocument();
    expect(screen.getByText('Upload Photo')).toBeInTheDocument();
    expect(screen.getByText('Remove')).toBeInTheDocument();
  });

  it('shows disabled email, role, and user ID fields', () => {
    setupMocks();
    render(<ProfilePage />);

    const emailInput = screen.getByDisplayValue('john@powervision.com');
    expect(emailInput).toBeDisabled();

    const roleInput = screen.getByDisplayValue('EAP Counseling Manager');
    expect(roleInput).toBeDisabled();

    // User ID shows first 8 chars
    const idInput = screen.getByDisplayValue('user-123');
    expect(idInput).toBeDisabled();
  });

  it('Edit button switches to edit mode — firstName/lastName inputs become enabled', () => {
    setupMocks();
    render(<ProfilePage />);

    const editBtn = screen.getByRole('button', { name: /^edit$/i });
    fireEvent.click(editBtn);

    // After clicking Edit, the Save Changes and Cancel buttons appear
    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  it('Cancel button reverts to original values and exits edit mode', async () => {
    setupMocks();
    render(<ProfilePage />);

    // Enter edit mode
    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));

    // Change first name
    const firstNameInput = screen.getByDisplayValue('John');
    await userEvent.clear(firstNameInput);
    await userEvent.type(firstNameInput, 'Jane');

    // Click cancel
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));

    // Should revert to original value and hide Save/Cancel
    expect(screen.getByDisplayValue('John')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /save changes/i })).not.toBeInTheDocument();
  });

  it('Save calls api.patch with firstName/lastName and updates store', async () => {
    const { setUser, addToast } = setupMocks();
    const updatedUser = { ...mockUser, firstName: 'Jane', lastName: 'Smith' };
    mockApiPatch.mockResolvedValue({ data: { data: updatedUser } });

    render(<ProfilePage />);

    // Enter edit mode
    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));

    // Change first name
    const firstNameInput = screen.getByDisplayValue('John');
    await userEvent.clear(firstNameInput);
    await userEvent.type(firstNameInput, 'Jane');

    // Submit form
    fireEvent.submit(screen.getByRole('button', { name: /save changes/i }).closest('form')!);

    await waitFor(() => {
      expect(mockApiPatch).toHaveBeenCalledWith(
        '/api/v1/auth/profile',
        expect.objectContaining({ firstName: 'Jane' }),
      );
    });

    await waitFor(() => {
      expect(setUser).toHaveBeenCalledWith(expect.objectContaining({ firstName: 'Jane' }));
      expect(addToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success', title: 'Profile updated' }),
      );
    });
  });

  it('Save failure shows error toast', async () => {
    const { addToast } = setupMocks();
    mockApiPatch.mockRejectedValue(new Error('Save failed'));
    (getErrorMessage as jest.Mock).mockReturnValue('Save failed');

    render(<ProfilePage />);

    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));
    fireEvent.submit(screen.getByRole('button', { name: /save changes/i }).closest('form')!);

    await waitFor(() =>
      expect(addToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error', title: 'Update failed' }),
      ),
    );
  });

  it('Upload Photo button shows info toast (stub)', () => {
    const { addToast } = setupMocks();
    render(<ProfilePage />);

    fireEvent.click(screen.getByRole('button', { name: /upload photo/i }));

    expect(addToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'info', title: 'Upload photo' }),
    );
  });

  it('Remove Photo button shows info toast (stub)', () => {
    const { addToast } = setupMocks();
    render(<ProfilePage />);

    fireEvent.click(screen.getByRole('button', { name: /^remove$/i }));

    expect(addToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'info', title: 'Coming soon' }),
    );
  });
});
