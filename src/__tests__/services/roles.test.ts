import {
  rolesService,
  buildPermissionMap,
  permissionMapToPayload,
  canPerformAction,
  isOwnOnly,
  levelIndex,
  LEGACY_ACCESS_LEVELS,
  type RolePermission,
  type PermissionMap,
} from '@/lib/services/roles';
import api from '@/lib/api';

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

describe('rolesService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/roles', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await rolesService.list();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/roles', { signal: undefined });
  });

  it('getById calls GET /api/v1/roles/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await rolesService.getById('role-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/roles/role-123', { signal: undefined });
  });

  it('create calls POST /api/v1/roles', async () => {
    const payload = {
      name: 'case_manager',
      displayName: 'Case Manager',
      description: 'Manages cases',
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await rolesService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/roles', payload);
  });

  it('update calls PATCH /api/v1/roles/:id', async () => {
    const payload = { displayName: 'Senior Manager', description: 'Senior manager role' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await rolesService.update('role-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/roles/role-123', payload);
  });

  it('remove calls DELETE /api/v1/roles/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await rolesService.remove('role-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/roles/role-123');
  });

  it('getPermissions calls GET /api/v1/roles/:roleId/permissions', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await rolesService.getPermissions('role-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/roles/role-123/permissions', {
      signal: undefined,
    });
  });

  it('setPermissions calls POST /api/v1/roles/:roleId/permissions with CRUD flags', async () => {
    const payload = {
      permissions: [
        {
          module: 'user_profile',
          canNavigate: true,
          canRead: true,
          canCreate: false,
          canUpdate: false,
          canDelete: false,
        },
        {
          module: 'scheduler_portal',
          canNavigate: true,
          canRead: true,
          canCreate: true,
          canUpdate: true,
          canDelete: false,
        },
        {
          module: 'provider_portal',
          canNavigate: true,
          canRead: true,
          canCreate: true,
          canUpdate: true,
          canDelete: true,
        },
      ],
    };
    mockApi.post.mockResolvedValue({ data: { data: [] } });
    await rolesService.setPermissions('role-123', payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/roles/role-123/permissions', payload);
  });

  it('getUserCount calls GET /api/v1/roles/:roleId/user-count', async () => {
    mockApi.get.mockResolvedValue({ data: { data: { count: 5 } } });
    const res = await rolesService.getUserCount('role-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/roles/role-123/user-count', {
      signal: undefined,
    });
    expect(res.data.data.count).toBe(5);
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Network error'));
    await expect(rolesService.getById('bad-id')).rejects.toThrow('Network error');
  });
});

// ── Helper: buildPermissionMap ────────────────────────────────────────────────

describe('buildPermissionMap', () => {
  function makePerm(module: string, overrides: Partial<RolePermission> = {}): RolePermission {
    return {
      id: `perm-${module}`,
      roleId: 'role-1',
      module,
      accessLevel: 'read',
      canNavigate: true,
      canRead: true,
      canCreate: false,
      canUpdate: false,
      canDelete: false,
      isRestricted: false,
      ...overrides,
    };
  }

  it('returns an empty map for an empty array', () => {
    expect(buildPermissionMap([])).toEqual({});
  });

  it('indexes permissions by module key', () => {
    const perms = [makePerm('dashboard'), makePerm('user_profile')];
    const map = buildPermissionMap(perms);
    expect(Object.keys(map)).toHaveLength(2);
    expect(map['dashboard']?.module).toBe('dashboard');
    expect(map['user_profile']?.module).toBe('user_profile');
  });

  it('preserves all fields on the permission object', () => {
    const perm = makePerm('scheduler_portal', { accessLevel: 'full', canDelete: true });
    const map = buildPermissionMap([perm]);
    expect(map['scheduler_portal']).toEqual(perm);
  });

  it('last entry wins when duplicate modules appear', () => {
    const first = makePerm('dashboard', { accessLevel: 'read' });
    const second = makePerm('dashboard', { accessLevel: 'full', canDelete: true });
    const map = buildPermissionMap([first, second]);
    expect(map['dashboard']?.accessLevel).toBe('full');
  });
});

// ── Helper: permissionMapToPayload ────────────────────────────────────────────

describe('permissionMapToPayload', () => {
  function makeMapEntry(
    module: string,
    accessLevel: RolePermission['accessLevel'],
  ): RolePermission {
    return {
      id: `perm-${module}`,
      roleId: 'role-1',
      module,
      accessLevel,
      canNavigate: false,
      canRead: false,
      canCreate: false,
      canUpdate: false,
      canDelete: false,
      isRestricted: false,
    };
  }

  it('returns empty permissions array for an empty map', () => {
    expect(permissionMapToPayload({})).toEqual({ permissions: [] });
  });

  it('filters out entries where all CRUD flags are false', () => {
    // dashboard has all CRUD flags false — must be excluded
    const map: PermissionMap = {
      dashboard: makeMapEntry('dashboard', 'none'),
      user_profile: { ...makeMapEntry('user_profile', 'read'), canRead: true },
    };
    const payload = permissionMapToPayload(map);
    expect(payload.permissions).toHaveLength(1);
    expect(payload.permissions[0]?.module).toBe('user_profile');
  });

  it('includes all entries where at least one CRUD flag is true', () => {
    const map: PermissionMap = {
      dashboard: { ...makeMapEntry('dashboard', 'read'), canNavigate: true, canRead: true },
      scheduler_portal: {
        ...makeMapEntry('scheduler_portal', 'write'),
        canNavigate: true,
        canRead: true,
        canCreate: true,
        canUpdate: true,
      },
      provider_portal: {
        ...makeMapEntry('provider_portal', 'full'),
        canNavigate: true,
        canRead: true,
        canCreate: true,
        canUpdate: true,
        canDelete: true,
      },
    };
    const payload = permissionMapToPayload(map);
    expect(payload.permissions).toHaveLength(3);
    const modules = payload.permissions.map((p) => p.module);
    expect(modules).toContain('dashboard');
    expect(modules).toContain('scheduler_portal');
    expect(modules).toContain('provider_portal');
  });

  it('maps each entry to the full CRUD flag shape including isRestricted', () => {
    const map: PermissionMap = {
      hotline_portal: {
        ...makeMapEntry('hotline_portal', 'read'),
        canNavigate: true,
        canRead: true,
      },
    };
    const payload = permissionMapToPayload(map);
    expect(payload.permissions[0]).toEqual({
      module: 'hotline_portal',
      canNavigate: true,
      canRead: true,
      canCreate: false,
      canUpdate: false,
      canDelete: false,
      isRestricted: false,
    });
  });

  it('excludes entries where isRestricted is true but all CRUD flags are false', () => {
    const map: PermissionMap = {
      dashboard: { ...makeMapEntry('dashboard', 'none'), isRestricted: true },
    };
    const payload = permissionMapToPayload(map);
    expect(payload.permissions).toHaveLength(0);
  });

  it('includes entry with canRead true and isRestricted true, preserving isRestricted in output', () => {
    const map: PermissionMap = {
      session_log: {
        ...makeMapEntry('session_log', 'restricted'),
        canNavigate: true,
        canRead: true,
        isRestricted: true,
      },
    };
    const payload = permissionMapToPayload(map);
    expect(payload.permissions).toHaveLength(1);
    expect(payload.permissions[0]?.canRead).toBe(true);
    expect(payload.permissions[0]?.isRestricted).toBe(true);
  });

  it('includes entry when only canNavigate is true', () => {
    const map: PermissionMap = {
      dashboard: { ...makeMapEntry('dashboard', 'navigate'), canNavigate: true },
    };
    const payload = permissionMapToPayload(map);
    expect(payload.permissions).toHaveLength(1);
    expect(payload.permissions[0]?.module).toBe('dashboard');
    expect(payload.permissions[0]?.canNavigate).toBe(true);
    expect(payload.permissions[0]?.canRead).toBe(false);
  });
});

// ── Helper: canPerformAction ──────────────────────────────────────────────────

describe('canPerformAction', () => {
  const fullPerm: RolePermission = {
    id: 'p1',
    roleId: 'r1',
    module: 'provider_portal',
    accessLevel: 'full',
    canNavigate: true,
    canRead: true,
    canCreate: true,
    canUpdate: true,
    canDelete: true,
    isRestricted: false,
  };

  it('returns false when perm is undefined', () => {
    expect(canPerformAction(undefined, 'read')).toBe(false);
    expect(canPerformAction(undefined, 'navigate')).toBe(false);
  });

  it('checks canNavigate for action "navigate"', () => {
    expect(canPerformAction(fullPerm, 'navigate')).toBe(true);
    expect(canPerformAction({ ...fullPerm, canNavigate: false }, 'navigate')).toBe(false);
  });

  it('checks canRead for action "read"', () => {
    expect(canPerformAction(fullPerm, 'read')).toBe(true);
    expect(canPerformAction({ ...fullPerm, canRead: false }, 'read')).toBe(false);
  });

  it('checks canCreate for action "create"', () => {
    expect(canPerformAction(fullPerm, 'create')).toBe(true);
    expect(canPerformAction({ ...fullPerm, canCreate: false }, 'create')).toBe(false);
  });

  it('checks canUpdate for action "update"', () => {
    expect(canPerformAction(fullPerm, 'update')).toBe(true);
    expect(canPerformAction({ ...fullPerm, canUpdate: false }, 'update')).toBe(false);
  });

  it('checks canDelete for action "delete"', () => {
    expect(canPerformAction(fullPerm, 'delete')).toBe(true);
    expect(canPerformAction({ ...fullPerm, canDelete: false }, 'delete')).toBe(false);
  });
});

// ── Helper: isOwnOnly (function) ─────────────────────────────────────────────

describe('isOwnOnly (helper function)', () => {
  it('returns false when perm is undefined', () => {
    expect(isOwnOnly(undefined)).toBe(false);
  });

  it('returns true when perm.isRestricted is true', () => {
    const perm = {
      id: 'p1',
      roleId: 'r1',
      module: 'provider_portal',
      accessLevel: 'restricted' as const,
      canNavigate: true,
      canRead: true,
      canCreate: false,
      canUpdate: false,
      canDelete: false,
      isRestricted: true,
    };
    expect(isOwnOnly(perm)).toBe(true);
  });

  it('returns false when perm.isRestricted is false', () => {
    const perm = {
      id: 'p1',
      roleId: 'r1',
      module: 'dashboard',
      accessLevel: 'read' as const,
      canNavigate: true,
      canRead: true,
      canCreate: false,
      canUpdate: false,
      canDelete: false,
      isRestricted: false,
    };
    expect(isOwnOnly(perm)).toBe(false);
  });
});

// ── Helper: levelIndex ────────────────────────────────────────────────────────

describe('levelIndex', () => {
  it('returns correct index for each level (0–6)', () => {
    expect(levelIndex('none')).toBe(0);
    expect(levelIndex('restricted')).toBe(1);
    expect(levelIndex('navigate')).toBe(2);
    expect(levelIndex('read')).toBe(3);
    expect(levelIndex('create')).toBe(4);
    expect(levelIndex('write')).toBe(5);
    expect(levelIndex('full')).toBe(6);
  });

  it('returns indices consistent with LEGACY_ACCESS_LEVELS order', () => {
    LEGACY_ACCESS_LEVELS.forEach((level, idx) => {
      expect(levelIndex(level)).toBe(idx);
    });
  });

  it('higher levels have a strictly greater index than lower levels', () => {
    expect(levelIndex('full')).toBeGreaterThan(levelIndex('write'));
    expect(levelIndex('write')).toBeGreaterThan(levelIndex('create'));
    expect(levelIndex('create')).toBeGreaterThan(levelIndex('read'));
    expect(levelIndex('read')).toBeGreaterThan(levelIndex('navigate'));
    expect(levelIndex('navigate')).toBeGreaterThan(levelIndex('none'));
  });
});
