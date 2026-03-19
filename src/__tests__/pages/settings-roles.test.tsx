/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import RolesPage from '@/app/(dashboard)/dashboard/settings/roles/page';
import { rolesService } from '@/lib/services/roles';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/stores/ui-store';
import { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/lib/services/roles', () => ({
  rolesService: {
    list: jest.fn(),
    getPermissions: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    setPermissions: jest.fn(),
    remove: jest.fn(),
    getUserCount: jest.fn(),
  },
  buildPermissionMap: jest.fn((perms: unknown[]) => {
    const map: Record<string, unknown> = {};
    if (Array.isArray(perms)) {
      perms.forEach((p) => {
        const perm = p as { module: string };
        map[perm.module] = perm;
      });
    }
    return map;
  }),
  permissionMapToPayload: jest.fn(() => ({ permissions: [] })),
  LEGACY_ACCESS_LEVELS: ['none', 'restricted', 'navigate', 'read', 'create', 'write', 'full'],
  ACCESS_LEVELS: ['none', 'restricted', 'navigate', 'read', 'create', 'write', 'full'],
  CMS_MODULES: [
    { key: 'dashboard', label: 'Dashboard', platform: 'cms', group: 'Administration' },
    { key: 'user_profile', label: 'User Profile', platform: 'cms', group: 'Administration' },
  ],
  MOBILE_MODULES: [
    { key: 'mobile_dashboard', label: 'Dashboard', platform: 'mobile', group: 'Mobile' },
  ],
  PV_MODULES: [{ key: 'dashboard', label: 'Dashboard', platform: 'cms', group: 'Administration' }],
  MODULE_DESCRIPTIONS: {
    dashboard: 'Access the main operations dashboard',
    user_profile: 'View and manage personal profiles',
    mobile_dashboard: 'View mobile dashboard',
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
  default: { get: jest.fn() },
  getErrorMessage: jest.fn((err: unknown) => (err instanceof Error ? err.message : 'An error')),
}));

jest.mock('@/lib/cn', () => ({
  cn: (...classes: string[]) => classes.filter(Boolean).join(' '),
}));

const mockRolesList = (rolesService as unknown as { list: jest.Mock }).list;
const mockGetPermissions = (rolesService as unknown as { getPermissions: jest.Mock })
  .getPermissions;
const mockCreate = (rolesService as unknown as { create: jest.Mock }).create;
const mockRemove = (rolesService as unknown as { remove: jest.Mock }).remove;
const mockGetUserCount = (rolesService as unknown as { getUserCount: jest.Mock }).getUserCount;
const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;
const mockedUseToast = useToast as unknown as jest.Mock;

// ── Fixtures ──────────────────────────────────────────────────────────────────

function makeRole(id: string, name: string, overrides: Record<string, unknown> = {}) {
  return {
    id,
    name,
    displayName: name.replace(/_/g, ' '),
    description: `Description for ${name}`,
    isSystem: true,
    isActive: true,
    adminAccess: false,
    cmsAccess: true,
    mobileAccess: false,
    permissions: [],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

const sysRoles = [
  makeRole('r1', 'Super_Admin', { adminAccess: true }),
  makeRole('r2', 'EAPCounseling_Manager'),
];

function setupMocks({ adminAccess = false }: { adminAccess?: boolean } = {}) {
  const addToast = jest.fn();
  mockedUseAuthStore.mockReturnValue({
    user: {
      id: 'u1',
      role: adminAccess ? 'Super_Admin' : 'EAPCounseling_Manager',
      roleEntity: {
        adminAccess,
        name: adminAccess ? 'Super_Admin' : 'EAPCounseling_Manager',
      },
    },
    // Simulate DB-sourced permission: Super_Admin has user_role_security:update
    can: jest.fn(
      (module: string, action: string) =>
        adminAccess && module === 'user_role_security' && action === 'update',
    ),
  });
  mockedUseToast.mockReturnValue({ addToast });
  mockGetPermissions.mockResolvedValue({ data: { data: [] } });
  return { addToast };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('RolesPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders loading skeleton while roles are fetching', () => {
    setupMocks();
    mockRolesList.mockReturnValue(new Promise(() => {}));
    render(<RolesPage />);

    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders role list in sidebar after load and auto-selects first role', async () => {
    setupMocks();
    mockRolesList.mockResolvedValue({ data: { data: sysRoles } });

    render(<RolesPage />);

    // Both roles appear in sidebar (may appear multiple times due to editor panel too)
    await waitFor(() =>
      expect(screen.getAllByText('Super Admin').length).toBeGreaterThanOrEqual(1),
    );
    expect(screen.getAllByText('EAPCounseling Manager').length).toBeGreaterThanOrEqual(1);
  });

  it('role editor panel shows displayName and platform toggles', async () => {
    setupMocks();
    mockRolesList.mockResolvedValue({ data: { data: sysRoles } });

    render(<RolesPage />);

    await waitFor(() =>
      expect(screen.getAllByText('Super Admin').length).toBeGreaterThanOrEqual(1),
    );

    // Platform toggles visible in editor
    expect(screen.getByText('Admin Panel')).toBeInTheDocument();
    expect(screen.getByText('CMS Web Portal')).toBeInTheDocument();
    expect(screen.getByText('Mobile App')).toBeInTheDocument();
  });

  it('renders permission matrix after permissions load', async () => {
    setupMocks({ adminAccess: true });
    mockRolesList.mockResolvedValue({
      data: { data: [makeRole('r1', 'Super_Admin', { adminAccess: true })] },
    });
    mockGetPermissions.mockResolvedValue({
      data: {
        data: [
          {
            id: 'p1',
            roleId: 'r1',
            module: 'dashboard',
            accessLevel: 'full',
            canNavigate: true,
            canRead: true,
            canCreate: true,
            canUpdate: true,
            canDelete: true,
            isRestricted: false,
          },
        ],
      },
    });

    render(<RolesPage />);

    await waitFor(() => expect(screen.getByText('Dashboard')).toBeInTheDocument());
  });

  it('Create Role button visible only for Super_Admin (adminAccess=true)', async () => {
    setupMocks({ adminAccess: true });
    mockRolesList.mockResolvedValue({ data: { data: sysRoles } });

    render(<RolesPage />);

    await waitFor(() => expect(screen.getByText('Role Management')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /create role/i })).toBeInTheDocument();
  });

  it('Create Role button NOT visible for non-admin users', async () => {
    setupMocks({ adminAccess: false });
    mockRolesList.mockResolvedValue({ data: { data: sysRoles } });

    render(<RolesPage />);

    await waitFor(() => expect(screen.getByText('Role Management')).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: /create role/i })).not.toBeInTheDocument();
  });

  it('CreateRoleModal submit calls rolesService.create with correct payload', async () => {
    const { addToast } = setupMocks({ adminAccess: true });
    mockRolesList.mockResolvedValue({ data: { data: sysRoles } });
    mockCreate.mockResolvedValue({
      data: { data: makeRole('r-new', 'Custom_Role', { isSystem: false }) },
    });
    // Second call after reload
    mockRolesList.mockResolvedValueOnce({ data: { data: sysRoles } }).mockResolvedValue({
      data: {
        data: [...sysRoles, makeRole('r-new', 'Custom_Role', { isSystem: false })],
      },
    });

    render(<RolesPage />);

    await waitFor(() => expect(screen.getByText('Role Management')).toBeInTheDocument());

    // Open modal
    fireEvent.click(screen.getByRole('button', { name: /create role/i }));

    await waitFor(() =>
      expect(screen.getByPlaceholderText(/e\.g\. Custom_Role/i)).toBeInTheDocument(),
    );

    // Fill in the form
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. Custom_Role/i), {
      target: { value: 'TestRole' },
    });
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. Custom Role/i), {
      target: { value: 'Test Role' },
    });

    // Click Create Role inside the modal (the Submit button)
    const createBtns = screen.getAllByRole('button', { name: /create role/i });
    // The modal button is the last one (the page header button is first)
    const modalCreateBtn = createBtns[createBtns.length - 1]!;
    fireEvent.click(modalCreateBtn);

    await waitFor(() =>
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'TestRole', displayName: 'Test Role' }),
      ),
    );
    await waitFor(() =>
      expect(addToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success', title: 'Role created' }),
      ),
    );
  });

  it('Delete button calls getUserCount then remove on confirm', async () => {
    const { addToast } = setupMocks({ adminAccess: true });
    // Non-system role so Delete button appears
    const customRole = makeRole('r-custom', 'Custom_Role', { isSystem: false });
    mockRolesList.mockResolvedValue({ data: { data: [customRole] } });
    mockGetUserCount.mockResolvedValue({ data: { data: { count: 0 } } });
    mockRemove.mockResolvedValue({});
    // Reload after delete
    mockRolesList.mockResolvedValueOnce({ data: { data: [customRole] } }).mockResolvedValue({
      data: { data: [] },
    });

    render(<RolesPage />);

    // "Custom Role" appears in both sidebar and editor header
    await waitFor(() =>
      expect(screen.getAllByText('Custom Role').length).toBeGreaterThanOrEqual(1),
    );

    // Click Delete button in the editor header
    const deleteBtn = screen.getByRole('button', { name: /^delete$/i });
    fireEvent.click(deleteBtn);

    // DeleteConfirm modal opens — wait for user count to load
    await waitFor(() => expect(mockGetUserCount).toHaveBeenCalledWith('r-custom'));
    await waitFor(() =>
      expect(screen.getByText(/currently no users assigned/i)).toBeInTheDocument(),
    );

    // Confirm delete
    const confirmBtn = screen.getByRole('button', { name: /delete role/i });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(mockRemove).toHaveBeenCalledWith('r-custom');
      expect(addToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success', title: 'Role deleted' }),
      );
    });
  });

  it('error state on load shows "Retry" button', async () => {
    setupMocks();
    mockRolesList.mockRejectedValue(new Error('Fetch failed'));
    (getErrorMessage as jest.Mock).mockReturnValue('Fetch failed');

    render(<RolesPage />);

    await waitFor(() => expect(screen.getByText('Fetch failed')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });
});
