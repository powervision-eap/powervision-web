/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InviteUserPage from '@/app/(dashboard)/dashboard/users/invite/page';
import { usersService } from '@/lib/services';
import { rolesService } from '@/lib/services/roles';
import { useToast } from '@/stores/ui-store';
import { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/lib/services', () => ({
  usersService: {
    create: jest.fn(),
  },
}));

jest.mock('@/lib/services/roles', () => ({
  rolesService: {
    list: jest.fn(),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: jest.fn(),
}));

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
  getErrorMessage: jest.fn((err: unknown) => (err instanceof Error ? err.message : 'An error')),
}));

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({ push: jest.fn() })),
  usePathname: jest.fn(() => '/dashboard/users/invite'),
  useSearchParams: jest.fn(() => new URLSearchParams()),
  useParams: jest.fn(() => ({})),
}));

// Re-import after mocking to get the mocked version
import { useRouter, useSearchParams } from 'next/navigation';

const mockRolesList = (rolesService as unknown as { list: jest.Mock }).list;
const mockUsersCreate = (usersService as unknown as { create: jest.Mock }).create;
const mockedUseToast = useToast as unknown as jest.Mock;
const mockedUseRouter = useRouter as unknown as jest.Mock;
const mockedUseSearchParams = useSearchParams as unknown as jest.Mock;

// ── Fixtures ──────────────────────────────────────────────────────────────────

const CMS_ROLE_ID = '11111111-1111-1111-1111-111111111111';
const NON_CMS_ROLE_ID = '22222222-2222-2222-2222-222222222222';

const cmsRole = {
  id: CMS_ROLE_ID,
  name: 'EAPCounseling_Manager',
  displayName: 'EAP Counseling Manager',
  cmsAccess: true,
  adminAccess: false,
  mobileAccess: false,
  isSystem: true,
  isActive: true,
  description: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

const nonCmsRole = {
  id: NON_CMS_ROLE_ID,
  name: 'Regular_User',
  displayName: 'Client User',
  cmsAccess: false,
  adminAccess: false,
  mobileAccess: true,
  isSystem: true,
  isActive: true,
  description: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

function setupMocks() {
  const addToast = jest.fn();
  const errorToast = jest.fn();
  const push = jest.fn();
  mockedUseToast.mockReturnValue({
    addToast,
    success: jest.fn(),
    error: errorToast,
    warning: jest.fn(),
    info: jest.fn(),
  });
  mockedUseRouter.mockReturnValue({ push });
  return { addToast, errorToast, push };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('InviteUserPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders loading spinner while roles are fetching', () => {
    setupMocks();
    mockRolesList.mockReturnValue(new Promise(() => {}));
    render(<InviteUserPage />);

    expect(screen.getByText(/loading roles/i)).toBeInTheDocument();
  });

  it('renders role dropdown populated with only cmsAccess=true roles', async () => {
    setupMocks();
    mockRolesList.mockResolvedValue({ data: { data: [cmsRole, nonCmsRole] } });
    render(<InviteUserPage />);

    await waitFor(() => expect(screen.queryByText(/loading roles/i)).not.toBeInTheDocument());

    const dropdown = screen.getByRole('combobox');
    expect(dropdown).toBeInTheDocument();

    // CMS role should be visible
    expect(screen.getByRole('option', { name: 'EAP Counseling Manager' })).toBeInTheDocument();
    // Non-CMS role should NOT be visible
    expect(screen.queryByRole('option', { name: 'Client User' })).not.toBeInTheDocument();
  });

  it('shows "No roles available" message when rolesService returns empty array', async () => {
    setupMocks();
    mockRolesList.mockResolvedValue({ data: { data: [] } });
    render(<InviteUserPage />);

    await waitFor(() => expect(screen.queryByText(/loading roles/i)).not.toBeInTheDocument());

    expect(screen.getByText(/no roles available/i)).toBeInTheDocument();
  });

  it('validation: submitting empty form shows required field errors', async () => {
    setupMocks();
    mockRolesList.mockResolvedValue({ data: { data: [cmsRole] } });
    render(<InviteUserPage />);

    await waitFor(() => expect(screen.queryByText(/loading roles/i)).not.toBeInTheDocument());

    fireEvent.submit(screen.getByRole('button', { name: /create user/i }).closest('form')!);

    await waitFor(() => {
      expect(screen.getByText('First name is required')).toBeInTheDocument();
      expect(screen.getByText('Last name is required')).toBeInTheDocument();
    });
  });

  it('validation: submitting empty form shows validation error toast', async () => {
    const { errorToast } = setupMocks();
    mockRolesList.mockResolvedValue({ data: { data: [cmsRole] } });
    render(<InviteUserPage />);

    await waitFor(() => expect(screen.queryByText(/loading roles/i)).not.toBeInTheDocument());

    fireEvent.submit(screen.getByRole('button', { name: /create user/i }).closest('form')!);

    await waitFor(() => {
      expect(errorToast).toHaveBeenCalledWith(
        'Missing required fields',
        'Please fill in all required fields marked with an asterisk.',
      );
    });
  });

  it('validation: submitting empty form scrolls to first error', async () => {
    setupMocks();
    mockRolesList.mockResolvedValue({ data: { data: [cmsRole] } });
    render(<InviteUserPage />);

    await waitFor(() => expect(screen.queryByText(/loading roles/i)).not.toBeInTheDocument());

    fireEvent.submit(screen.getByRole('button', { name: /create user/i }).closest('form')!);

    await waitFor(() => {
      expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    });
  });

  it('validation: invalid email shows email validation error', async () => {
    setupMocks();
    mockRolesList.mockResolvedValue({ data: { data: [cmsRole] } });
    render(<InviteUserPage />);

    await waitFor(() => expect(screen.queryByText(/loading roles/i)).not.toBeInTheDocument());

    await userEvent.type(screen.getByPlaceholderText(/first name/i), 'John');
    await userEvent.type(screen.getByPlaceholderText(/last name/i), 'Doe');
    await userEvent.type(screen.getByPlaceholderText(/staff@company.com/i), 'not-an-email');

    fireEvent.submit(screen.getByRole('button', { name: /create user/i }).closest('form')!);

    await waitFor(() =>
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument(),
    );
  });

  it('successful submit calls usersService.create and navigates to /dashboard/users', async () => {
    const { push, addToast } = setupMocks();
    mockRolesList.mockResolvedValue({ data: { data: [cmsRole] } });
    mockUsersCreate.mockResolvedValue({ data: { data: { id: 'new-user-id' } } });

    render(<InviteUserPage />);

    await waitFor(() => expect(screen.queryByText(/loading roles/i)).not.toBeInTheDocument());

    await userEvent.type(screen.getByPlaceholderText(/first name/i), 'John');
    await userEvent.type(screen.getByPlaceholderText(/last name/i), 'Doe');
    await userEvent.type(screen.getByPlaceholderText(/staff@company.com/i), 'john@test.com');

    // Select the role
    const dropdown = screen.getByRole('combobox');
    await userEvent.selectOptions(dropdown, CMS_ROLE_ID);

    fireEvent.submit(screen.getByRole('button', { name: /create user/i }).closest('form')!);

    await waitFor(() => {
      expect(mockUsersCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@test.com',
          roleId: CMS_ROLE_ID,
        }),
      );
      expect(addToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success', title: 'User invited' }),
      );
      expect(push).toHaveBeenCalledWith('/dashboard/users');
    });
  });

  it('defaults userType to provider and submits isProvider=true when ?userType=provider is in URL', async () => {
    const { push } = setupMocks();
    // Override useSearchParams for this specific test to simulate ?userType=provider
    mockedUseSearchParams.mockReturnValueOnce(new URLSearchParams('userType=provider'));
    mockRolesList.mockResolvedValue({ data: { data: [cmsRole] } });
    mockUsersCreate.mockResolvedValue({ data: { data: { id: 'provider-user-id' } } });

    render(<InviteUserPage />);
    await waitFor(() => expect(screen.queryByText(/loading roles/i)).not.toBeInTheDocument());

    await userEvent.type(screen.getByPlaceholderText(/first name/i), 'Jane');
    await userEvent.type(screen.getByPlaceholderText(/last name/i), 'Smith');
    await userEvent.type(screen.getByPlaceholderText(/staff@company.com/i), 'jane@test.com');

    const dropdown = screen.getByRole('combobox');
    await userEvent.selectOptions(dropdown, CMS_ROLE_ID);

    fireEvent.submit(screen.getByRole('button', { name: /create user/i }).closest('form')!);

    await waitFor(() => {
      expect(mockUsersCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          isProvider: true,
          isHrPoc: false,
        }),
      );
      expect(push).toHaveBeenCalledWith('/dashboard/users');
    });
  });

  it('submit failure shows error toast', async () => {
    const { addToast } = setupMocks();
    mockRolesList.mockResolvedValue({ data: { data: [cmsRole] } });
    mockUsersCreate.mockRejectedValue(new Error('Email already exists'));
    (getErrorMessage as jest.Mock).mockReturnValue('Email already exists');

    render(<InviteUserPage />);

    await waitFor(() => expect(screen.queryByText(/loading roles/i)).not.toBeInTheDocument());

    await userEvent.type(screen.getByPlaceholderText(/first name/i), 'Jane');
    await userEvent.type(screen.getByPlaceholderText(/last name/i), 'Smith');
    await userEvent.type(screen.getByPlaceholderText(/staff@company.com/i), 'jane@test.com');

    const dropdown = screen.getByRole('combobox');
    await userEvent.selectOptions(dropdown, CMS_ROLE_ID);

    fireEvent.submit(screen.getByRole('button', { name: /create user/i }).closest('form')!);

    await waitFor(() =>
      expect(addToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error', title: 'Invite failed' }),
      ),
    );
  });
});
