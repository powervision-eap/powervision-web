/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import UsersPage from '@/app/(dashboard)/dashboard/users/page';
import { usersService } from '@/lib/services';
import { useToast } from '@/stores/ui-store';
import { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/lib/services', () => ({
  usersService: {
    list: jest.fn(),
    update: jest.fn(),
    unlock: jest.fn(),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: jest.fn(),
}));

jest.mock('@/stores/auth-store', () => ({
  COUNSELOR_ROLES: ['EAPCounseling_Counselor', 'EAPCounseling_Manager'],
}));

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
  getErrorMessage: jest.fn((err: unknown) => (err instanceof Error ? err.message : 'An error')),
}));

jest.mock('@/lib/services/roles', () => ({
  rolesService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [
          {
            id: 'r1',
            name: 'EAPCounseling_Manager',
            displayName: 'EAP Counseling Manager',
            description: null,
            isSystem: true,
            isActive: true,
            adminAccess: false,
            cmsAccess: true,
            mobileAccess: false,
          },
          {
            id: 'r2',
            name: 'Super_Admin',
            displayName: 'Super Administrator',
            description: null,
            isSystem: true,
            isActive: true,
            adminAccess: true,
            cmsAccess: true,
            mobileAccess: false,
          },
        ],
      },
    }),
  },
}));

// zodResolver and react-hook-form work fine in jsdom environment — no mock needed

const mockList = (usersService as unknown as { list: jest.Mock }).list;
const mockUpdate = (usersService as unknown as { update: jest.Mock }).update;
const mockUnlock = (usersService as unknown as { unlock: jest.Mock }).unlock;
const mockedUseToast = useToast as unknown as jest.Mock;

// ── Fixtures ──────────────────────────────────────────────────────────────────

function makeUser(id: string, overrides: Record<string, unknown> = {}) {
  return {
    id,
    email: `user${id}@test.com`,
    firstName: `First${id}`,
    lastName: `Last${id}`,
    role: 'EAPCounseling_Manager',
    roleEntity: {
      name: 'EAPCounseling_Manager',
      displayName: 'EAP Counseling Manager',
      adminAccess: false,
      cmsAccess: true,
      mobileAccess: false,
      permissionsVersion: 0,
    },
    isActive: true,
    lockedUntil: null,
    lastLoginAt: null,
    accountId: null,
    createdAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

function makePageResponse(
  users: ReturnType<typeof makeUser>[],
  total?: number,
  hasNext = false,
  hasPrev = false,
) {
  return {
    data: {
      data: users,
      meta: {
        total: total ?? users.length,
        page: 1,
        limit: 20,
        totalPages: 1,
        hasNext,
        hasPrev,
      },
    },
  };
}

function setupToast() {
  const addToast = jest.fn();
  mockedUseToast.mockReturnValue({ addToast });
  return { addToast };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('UsersPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders loading skeleton on mount', () => {
    setupToast();
    mockList.mockReturnValue(new Promise(() => {}));
    render(<UsersPage />);

    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders user list after data loads — table rows with name, email, role badge, status badge', async () => {
    setupToast();
    const user1 = makeUser('1');
    const user2 = makeUser('2', { role: 'Super_Admin' });
    mockList.mockResolvedValue(makePageResponse([user1, user2]));

    render(<UsersPage />);

    await waitFor(() => expect(screen.getByText('First1 Last1')).toBeInTheDocument());
    expect(screen.getByText('user1@test.com')).toBeInTheDocument();
    expect(screen.getByText('First2 Last2')).toBeInTheDocument();

    // Status badges
    expect(screen.getAllByText('Active').length).toBeGreaterThanOrEqual(1);
  });

  it('renders error state with "Try Again" button on API failure', async () => {
    setupToast();
    mockList.mockRejectedValue(new Error('Server error'));
    (getErrorMessage as jest.Mock).mockReturnValue('Server error');

    render(<UsersPage />);

    await waitFor(() => expect(screen.getByText('Server error')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('Edit button opens edit dialog and pre-fills form fields', async () => {
    setupToast();
    const user = makeUser('1');
    mockList.mockResolvedValue(makePageResponse([user]));
    mockUpdate.mockResolvedValue({ data: { data: user } });

    render(<UsersPage />);

    await waitFor(() => expect(screen.getByText('First1 Last1')).toBeInTheDocument());

    // Click Edit button
    const editBtn = screen.getByRole('button', { name: /^edit$/i });
    fireEvent.click(editBtn);

    // Dialog should appear with pre-filled values
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());
    expect(screen.getByDisplayValue('First1')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Last1')).toBeInTheDocument();
    expect(screen.getByDisplayValue('user1@test.com')).toBeInTheDocument();
  });

  it('Save in edit dialog calls usersService.update and shows success toast', async () => {
    const { addToast } = setupToast();
    const user = makeUser('1');
    const updated = { ...user, firstName: 'Updated' };
    mockList.mockResolvedValue(makePageResponse([user]));
    mockUpdate.mockResolvedValue({ data: { data: updated } });

    render(<UsersPage />);

    await waitFor(() => expect(screen.getByText('First1 Last1')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());

    // Click Save Changes
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({ firstName: 'First1', lastName: 'Last1' }),
      );
      expect(addToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success', title: 'User updated' }),
      );
    });
  });

  it('Edit dialog Cancel closes the dialog', async () => {
    setupToast();
    const user = makeUser('1');
    mockList.mockResolvedValue(makePageResponse([user]));

    render(<UsersPage />);

    await waitFor(() => expect(screen.getByText('First1 Last1')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());

    // Cancel
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('Unlock button calls usersService.unlock for locked users and shows success toast', async () => {
    const { addToast } = setupToast();
    const lockedUser = makeUser('locked', {
      lockedUntil: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    });
    mockList.mockResolvedValue(makePageResponse([lockedUser]));
    mockUnlock.mockResolvedValue({ data: { data: { ...lockedUser, lockedUntil: null } } });

    render(<UsersPage />);

    await waitFor(() => expect(screen.getByText('Firstlocked Lastlocked')).toBeInTheDocument());

    const unlockBtn = screen.getByRole('button', { name: /unlock/i });
    fireEvent.click(unlockBtn);

    await waitFor(() => {
      expect(mockUnlock).toHaveBeenCalledWith('locked');
      expect(addToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success', title: 'Account unlocked' }),
      );
    });
  });

  it('Unlock button only appears for users with lockedUntil in the future', async () => {
    setupToast();
    const activeUser = makeUser('active');
    const lockedUser = makeUser('locked', {
      lockedUntil: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    });
    const pastLockedUser = makeUser('past-locked', {
      lockedUntil: new Date(Date.now() - 10 * 60 * 1000).toISOString(), // in the past = NOT locked
    });
    mockList.mockResolvedValue(makePageResponse([activeUser, lockedUser, pastLockedUser]));

    render(<UsersPage />);

    await waitFor(() => expect(screen.getByText('Firstactive Lastactive')).toBeInTheDocument());

    // Only one unlock button for the truly locked user
    const unlockBtns = screen.queryAllByRole('button', { name: /unlock/i });
    expect(unlockBtns.length).toBe(1);
  });

  it('Deactivate toggle calls usersService.update({ isActive: false }) and updates row', async () => {
    const { addToast } = setupToast();
    const user = makeUser('1', { isActive: true });
    mockList.mockResolvedValue(makePageResponse([user]));
    mockUpdate.mockResolvedValue({ data: { data: { ...user, isActive: false } } });

    render(<UsersPage />);

    await waitFor(() => expect(screen.getByText('First1 Last1')).toBeInTheDocument());

    const deactivateBtn = screen.getByRole('button', { name: /deactivate/i });
    fireEvent.click(deactivateBtn);

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith('1', { isActive: false });
      expect(addToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success', title: 'User deactivated' }),
      );
    });
  });

  it('Activate toggle calls usersService.update({ isActive: true }) for inactive users', async () => {
    const { addToast } = setupToast();
    const user = makeUser('1', { isActive: false });
    mockList.mockResolvedValue(makePageResponse([user]));
    mockUpdate.mockResolvedValue({ data: { data: { ...user, isActive: true } } });

    render(<UsersPage />);

    await waitFor(() => expect(screen.getByText('First1 Last1')).toBeInTheDocument());

    const activateBtn = screen.getByRole('button', { name: /activate/i });
    fireEvent.click(activateBtn);

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith('1', { isActive: true });
      expect(addToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success', title: 'User activated' }),
      );
    });
  });

  it('Pagination: Next/Previous buttons work correctly and stat cards render counts', async () => {
    setupToast();
    const users = [makeUser('1'), makeUser('2')];
    // total=25 so pagination bar shows; page 1 hasNext=true
    mockList
      .mockResolvedValueOnce(makePageResponse(users, 25, true, false))
      .mockResolvedValue(makePageResponse(users, 25, false, true));

    render(<UsersPage />);

    await waitFor(() => expect(screen.getByText('First1 Last1')).toBeInTheDocument());

    // Stat cards
    expect(screen.getByText('25')).toBeInTheDocument(); // Total Users

    // Next button should be enabled
    const nextBtn = screen.getByRole('button', { name: /next/i });
    expect(nextBtn).not.toBeDisabled();
    fireEvent.click(nextBtn);

    await waitFor(() => expect(mockList).toHaveBeenCalledTimes(2));
    const page2Call = mockList.mock.calls[1][0] as Record<string, unknown>;
    expect(page2Call.page).toBe(2);
  });

  it('filter change passes status to API and resets to page 1', async () => {
    setupToast();
    const users = [makeUser('1')];
    mockList.mockResolvedValue(makePageResponse(users));

    render(<UsersPage />);

    await waitFor(() => expect(screen.getByText('First1 Last1')).toBeInTheDocument());

    // Click 'active' filter
    const activeBtn = screen.getByRole('button', { name: /^active$/i });
    fireEvent.click(activeBtn);

    await waitFor(() => expect(mockList).toHaveBeenCalledTimes(2));
    const lastCall = mockList.mock.calls[1][0] as Record<string, unknown>;
    expect(lastCall.status).toBe('active');
    expect(lastCall.page).toBe(1);
  });

  it('Role filter dropdown renders roles from rolesService.list', async () => {
    setupToast();
    mockList.mockResolvedValue(makePageResponse([makeUser('1')]));
    render(<UsersPage />);

    await waitFor(() => expect(screen.getByText('First1 Last1')).toBeInTheDocument());

    // The role filter select should contain the mocked roles
    const roleOptions = screen
      .getAllByRole('option')
      .filter(
        (opt) =>
          opt.textContent === 'EAP Counseling Manager' || opt.textContent === 'Super Administrator',
      );
    expect(roleOptions.length).toBe(2);
  });

  it('Edit modal role select shows role options from rolesService', async () => {
    setupToast();
    const user = makeUser('1');
    mockList.mockResolvedValue(makePageResponse([user]));
    mockUpdate.mockResolvedValue({ data: { data: user } });

    render(<UsersPage />);
    await waitFor(() => expect(screen.getByText('First1 Last1')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());

    // The role select in the dialog should have the mocked role options
    const dialog = screen.getByRole('dialog');
    const selects = dialog.querySelectorAll('select');
    const roleSelect = selects[0] as HTMLSelectElement | undefined; // role is the only select in the edit dialog
    expect(roleSelect).toBeDefined();
    expect(roleSelect!.querySelectorAll('option').length).toBeGreaterThanOrEqual(2);
  });
});
