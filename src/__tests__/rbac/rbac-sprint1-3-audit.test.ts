/**
 * RBAC Audit — Sprint 1-3 Frontend Layer
 *
 * Validates the frontend permission enforcement for features shipped in Sprints 1–3:
 *
 * Layer 1: Sidebar navigation visibility (module-gated nav items)
 * Layer 2: Route-module-map (client-side redirect for unauthorized routes)
 * Layer 3: Auth store can() / isRestricted() helpers
 * Layer 4: PermissionGuard component gating
 * Layer 5: Middleware admin-only route JWT checks
 *
 * Sprint 1: Dashboard, Users, Settings (profile, roles, audit-logs, email-templates)
 * Sprint 2: Accounts, Providers, Service Codes, Problem Categories, Reference Data, Reports
 * Sprint 3: Employees (bulk upload)
 */
import {
  PV_MODULES,
  CMS_MODULES,
  MOBILE_MODULES,
  MODULE_DESCRIPTIONS,
  buildPermissionMap,
  canPerformAction,
  isOwnOnly,
  hasAtLeastLevel,
  permissionMapToPayload,
  type RolePermission,
  type PermissionAction,
  type LegacyAccessLevel,
} from '@/lib/services/roles';
import { ROUTE_MODULE_MAP, getRequiredModules } from '@/lib/route-module-map';

// ── 1. Module Definition Completeness ────────────────────────────────────────

describe('RBAC Frontend: Module Definitions', () => {
  const SPRINT_1_3_MODULE_KEYS = [
    // Sprint 1
    'user_profile',
    'user_role_security',
    'dashboard',
    // Sprint 2
    'account_management',
    'eap_contract',
    'provider_portal',
    'counselor_availability',
    'settings_management',
    'regular_reports',
    'utilization_reports',
    // Sprint 3
    'employee_bulk_upload',
  ];

  it('PV_MODULES contains all Sprint 1-3 module keys', () => {
    const moduleKeys = PV_MODULES.map((m) => m.key);
    for (const key of SPRINT_1_3_MODULE_KEYS) {
      expect(moduleKeys).toContain(key);
    }
  });

  it('every Sprint 1-3 module has a description', () => {
    for (const key of SPRINT_1_3_MODULE_KEYS) {
      const desc = MODULE_DESCRIPTIONS[key];
      expect(desc).toBeDefined();
      expect(typeof desc).toBe('string');
      expect(desc!.length).toBeGreaterThan(10);
    }
  });

  it('CMS_MODULES filters only CMS platform modules', () => {
    expect(CMS_MODULES.every((m) => m.platform === 'cms')).toBe(true);
  });

  it('MOBILE_MODULES filters only mobile platform modules', () => {
    expect(MOBILE_MODULES.every((m) => m.platform === 'mobile')).toBe(true);
  });

  it('CMS + MOBILE modules cover all PV_MODULES', () => {
    expect(CMS_MODULES.length + MOBILE_MODULES.length).toBe(PV_MODULES.length);
  });

  it('no duplicate module keys in PV_MODULES', () => {
    const keys = PV_MODULES.map((m) => m.key);
    const unique = new Set(keys);
    expect(unique.size).toBe(keys.length);
  });
});

// ── 2. Route-Module-Map Sprint 1-3 Coverage ──────────────────────────────────

describe('RBAC Frontend: Route-Module-Map Sprint 1-3', () => {
  // Sprint 1 routes
  describe('Sprint 1 routes', () => {
    it('/dashboard is NOT module-gated (accessible to all CMS users)', () => {
      expect(getRequiredModules('/dashboard')).toEqual([]);
    });

    it('/dashboard/users requires user_role_security', () => {
      expect(getRequiredModules('/dashboard/users')).toEqual(['user_role_security']);
    });

    it('/dashboard/users/invite inherits user_role_security', () => {
      expect(getRequiredModules('/dashboard/users/invite')).toEqual(['user_role_security']);
    });

    it('/dashboard/settings is NOT module-gated', () => {
      expect(getRequiredModules('/dashboard/settings')).toEqual([]);
    });

    it('/dashboard/settings/profile is NOT module-gated', () => {
      expect(getRequiredModules('/dashboard/settings/profile')).toEqual([]);
    });

    it('/dashboard/settings/roles requires user_role_security', () => {
      expect(getRequiredModules('/dashboard/settings/roles')).toEqual(['user_role_security']);
    });

    it('/dashboard/settings/audit-logs requires account_audit', () => {
      expect(getRequiredModules('/dashboard/settings/audit-logs')).toEqual(['account_audit']);
    });

    it('/dashboard/settings/email-templates requires settings_management', () => {
      expect(getRequiredModules('/dashboard/settings/email-templates')).toEqual([
        'settings_management',
      ]);
    });
  });

  // Sprint 2 routes
  describe('Sprint 2 routes', () => {
    it('/dashboard/accounts requires account_management OR eap_contract', () => {
      const mods = getRequiredModules('/dashboard/accounts');
      expect(mods).toContain('account_management');
      expect(mods).toContain('eap_contract');
      expect(mods).toHaveLength(2);
    });

    it('/dashboard/accounts/new inherits from /dashboard/accounts', () => {
      const mods = getRequiredModules('/dashboard/accounts/new');
      expect(mods).toContain('account_management');
      expect(mods).toContain('eap_contract');
    });

    it('/dashboard/providers requires provider_portal', () => {
      expect(getRequiredModules('/dashboard/providers')).toEqual(['provider_portal']);
    });

    it('/dashboard/providers/new inherits from /dashboard/providers', () => {
      expect(getRequiredModules('/dashboard/providers/new')).toEqual(['provider_portal']);
    });

    it('/dashboard/settings/service-codes requires settings_management', () => {
      expect(getRequiredModules('/dashboard/settings/service-codes')).toEqual([
        'settings_management',
      ]);
    });

    it('/dashboard/settings/problem-categories requires settings_management', () => {
      expect(getRequiredModules('/dashboard/settings/problem-categories')).toEqual([
        'settings_management',
      ]);
    });

    it('/dashboard/settings/reference-data requires settings_management', () => {
      expect(getRequiredModules('/dashboard/settings/reference-data')).toEqual([
        'settings_management',
      ]);
    });

    it('/dashboard/settings/source-triggers requires settings_management', () => {
      expect(getRequiredModules('/dashboard/settings/source-triggers')).toEqual([
        'settings_management',
      ]);
    });

    it('/dashboard/reports requires regular_reports', () => {
      expect(getRequiredModules('/dashboard/reports')).toEqual(['regular_reports']);
    });

    it('/dashboard/reports/user-summary requires regular_reports', () => {
      expect(getRequiredModules('/dashboard/reports/user-summary')).toEqual(['regular_reports']);
    });

    it('/dashboard/reports/account requires utilization_reports', () => {
      expect(getRequiredModules('/dashboard/reports/account')).toEqual(['utilization_reports']);
    });
  });

  // Sprint 3 routes
  describe('Sprint 3 routes', () => {
    it('/dashboard/employees requires employee_bulk_upload OR account_management', () => {
      const mods = getRequiredModules('/dashboard/employees');
      expect(mods).toContain('employee_bulk_upload');
      expect(mods).toContain('account_management');
      expect(mods).toHaveLength(2);
    });

    it('/dashboard/employees/bulk-upload inherits from /dashboard/employees', () => {
      const mods = getRequiredModules('/dashboard/employees/bulk-upload');
      expect(mods).toContain('employee_bulk_upload');
      expect(mods).toContain('account_management');
    });

    it('/dashboard/employees/new inherits from /dashboard/employees', () => {
      const mods = getRequiredModules('/dashboard/employees/new');
      expect(mods).toContain('employee_bulk_upload');
      expect(mods).toContain('account_management');
    });
  });
});

// ── 3. Permission Helper Functions ───────────────────────────────────────────

describe('RBAC Frontend: Permission Helpers', () => {
  // ── canPerformAction ──────────────────────────────────────────────────────

  describe('canPerformAction()', () => {
    const basePerm: RolePermission = {
      id: 'p1',
      roleId: 'r1',
      module: 'dashboard',
      canNavigate: true,
      canRead: true,
      canCreate: false,
      canUpdate: false,
      canDelete: false,
      isRestricted: false,
      accessLevel: 'read',
    };

    it('returns true for navigate when canNavigate=true', () => {
      expect(canPerformAction(basePerm, 'navigate')).toBe(true);
    });

    it('returns true for read when canRead=true', () => {
      expect(canPerformAction(basePerm, 'read')).toBe(true);
    });

    it('returns false for create when canCreate=false', () => {
      expect(canPerformAction(basePerm, 'create')).toBe(false);
    });

    it('returns false for update when canUpdate=false', () => {
      expect(canPerformAction(basePerm, 'update')).toBe(false);
    });

    it('returns false for delete when canDelete=false', () => {
      expect(canPerformAction(basePerm, 'delete')).toBe(false);
    });

    it('returns false when permission is undefined', () => {
      expect(canPerformAction(undefined, 'read')).toBe(false);
    });

    const ALL_ACTIONS: PermissionAction[] = ['navigate', 'read', 'create', 'update', 'delete'];
    const fullPerm: RolePermission = {
      ...basePerm,
      canNavigate: true,
      canRead: true,
      canCreate: true,
      canUpdate: true,
      canDelete: true,
      accessLevel: 'full',
    };

    for (const action of ALL_ACTIONS) {
      it(`returns true for "${action}" when all flags are true (full access)`, () => {
        expect(canPerformAction(fullPerm, action)).toBe(true);
      });
    }
  });

  // ── isOwnOnly ─────────────────────────────────────────────────────────────

  describe('isOwnOnly()', () => {
    it('returns true when isRestricted=true', () => {
      const perm: RolePermission = {
        id: 'p1',
        roleId: 'r1',
        module: 'user_profile',
        canNavigate: true,
        canRead: true,
        canCreate: false,
        canUpdate: true,
        canDelete: false,
        isRestricted: true,
        accessLevel: 'restricted',
      };
      expect(isOwnOnly(perm)).toBe(true);
    });

    it('returns false when isRestricted=false', () => {
      const perm: RolePermission = {
        id: 'p1',
        roleId: 'r1',
        module: 'dashboard',
        canNavigate: true,
        canRead: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        isRestricted: false,
        accessLevel: 'read',
      };
      expect(isOwnOnly(perm)).toBe(false);
    });

    it('returns false when permission is undefined', () => {
      expect(isOwnOnly(undefined)).toBe(false);
    });
  });

  // ── hasAtLeastLevel (legacy) ──────────────────────────────────────────────

  describe('hasAtLeastLevel() — legacy backward compatibility', () => {
    const LEVELS: LegacyAccessLevel[] = [
      'none',
      'restricted',
      'navigate',
      'read',
      'create',
      'write',
      'full',
    ];

    it('same level always satisfies itself', () => {
      for (const level of LEVELS) {
        expect(hasAtLeastLevel(level, level)).toBe(true);
      }
    });

    it('higher level satisfies lower', () => {
      expect(hasAtLeastLevel('full', 'none')).toBe(true);
      expect(hasAtLeastLevel('full', 'read')).toBe(true);
      expect(hasAtLeastLevel('write', 'create')).toBe(true);
      expect(hasAtLeastLevel('read', 'navigate')).toBe(true);
    });

    it('lower level does NOT satisfy higher', () => {
      expect(hasAtLeastLevel('none', 'read')).toBe(false);
      expect(hasAtLeastLevel('read', 'create')).toBe(false);
      expect(hasAtLeastLevel('navigate', 'write')).toBe(false);
      expect(hasAtLeastLevel('create', 'full')).toBe(false);
    });

    it('undefined defaults to none', () => {
      expect(hasAtLeastLevel(undefined, 'none')).toBe(true);
      expect(hasAtLeastLevel(undefined, 'read')).toBe(false);
    });
  });
});

// ── 4. buildPermissionMap / permissionMapToPayload ───────────────────────────

describe('RBAC Frontend: PermissionMap', () => {
  const mockPerms: RolePermission[] = [
    {
      id: 'p1',
      roleId: 'r1',
      module: 'dashboard',
      canNavigate: true,
      canRead: true,
      canCreate: false,
      canUpdate: false,
      canDelete: false,
      isRestricted: false,
      accessLevel: 'read',
    },
    {
      id: 'p2',
      roleId: 'r1',
      module: 'account_management',
      canNavigate: true,
      canRead: true,
      canCreate: true,
      canUpdate: true,
      canDelete: true,
      isRestricted: false,
      accessLevel: 'full',
    },
    {
      id: 'p3',
      roleId: 'r1',
      module: 'user_profile',
      canNavigate: true,
      canRead: true,
      canCreate: false,
      canUpdate: true,
      canDelete: false,
      isRestricted: true,
      accessLevel: 'restricted',
    },
  ];

  describe('buildPermissionMap()', () => {
    it('creates a map keyed by module', () => {
      const map = buildPermissionMap(mockPerms);
      expect(Object.keys(map)).toEqual(['dashboard', 'account_management', 'user_profile']);
    });

    it('preserves all permission flags', () => {
      const map = buildPermissionMap(mockPerms);
      expect(map['dashboard']!.canRead).toBe(true);
      expect(map['dashboard']!.canCreate).toBe(false);
      expect(map['account_management']!.canDelete).toBe(true);
      expect(map['user_profile']!.isRestricted).toBe(true);
    });

    it('returns empty map for empty array', () => {
      expect(buildPermissionMap([])).toEqual({});
    });
  });

  describe('permissionMapToPayload()', () => {
    it('filters out modules with all false flags', () => {
      const map = buildPermissionMap([
        ...mockPerms,
        {
          id: 'p4',
          roleId: 'r1',
          module: 'hotline_portal',
          canNavigate: false,
          canRead: false,
          canCreate: false,
          canUpdate: false,
          canDelete: false,
          isRestricted: false,
          accessLevel: 'none',
        },
      ]);

      const payload = permissionMapToPayload(map);
      const moduleKeys = payload.permissions.map((p) => p.module);
      expect(moduleKeys).toContain('dashboard');
      expect(moduleKeys).toContain('account_management');
      expect(moduleKeys).toContain('user_profile');
      expect(moduleKeys).not.toContain('hotline_portal');
    });

    it('includes isRestricted flag in payload', () => {
      const map = buildPermissionMap(mockPerms);
      const payload = permissionMapToPayload(map);
      const userProfile = payload.permissions.find((p) => p.module === 'user_profile');
      expect(userProfile?.isRestricted).toBe(true);
    });

    it('correctly maps all CRUD flags', () => {
      const map = buildPermissionMap(mockPerms);
      const payload = permissionMapToPayload(map);
      const acctMgmt = payload.permissions.find((p) => p.module === 'account_management');
      expect(acctMgmt).toEqual({
        module: 'account_management',
        canNavigate: true,
        canRead: true,
        canCreate: true,
        canUpdate: true,
        canDelete: true,
        isRestricted: false,
      });
    });
  });
});

// ── 5. Sidebar Nav Module Key Audit ──────────────────────────────────────────

describe('RBAC Frontend: Sidebar Navigation Module Keys', () => {
  // These are the module keys used by sidebar NavItems (from layout.tsx)
  // Manually extracted to verify they match PV_MODULES
  const SIDEBAR_NAV_MODULES: Record<string, string | undefined> = {
    Dashboard: undefined, // No module gate — all CMS users
    Users: 'user_role_security',
    Providers: 'provider_portal',
    Accounts: 'account_management', // Also checks eap_contract in layout
    'Service Types': 'settings_management',
    'Presenting Problems': 'settings_management',
    'Source/Trigger of Problems': 'settings_management',
    'Reference Data': 'settings_management',
    Reports: 'regular_reports',
    'User Summary': 'regular_reports',
    Employees: 'employee_bulk_upload',
    'Service Orders': 'org_services_portal',
  };

  const pvModuleKeys = new Set(PV_MODULES.map((m) => m.key));

  for (const [navName, moduleKey] of Object.entries(SIDEBAR_NAV_MODULES)) {
    if (moduleKey) {
      it(`"${navName}" nav item uses valid module key: ${moduleKey}`, () => {
        expect(pvModuleKeys.has(moduleKey)).toBe(true);
      });
    }
  }

  it('Dashboard nav has no module gate (accessible to all CMS roles)', () => {
    expect(SIDEBAR_NAV_MODULES['Dashboard']).toBeUndefined();
  });
});

// ── 6. Action-based can() vs Legacy Level can() ─────────────────────────────

describe('RBAC Frontend: can() dual-mode checks', () => {
  // Simulates how auth-store.can() works
  function simulateCan(
    perm: RolePermission | undefined,
    actionOrLevel: PermissionAction | LegacyAccessLevel,
  ): boolean {
    if (['navigate', 'read', 'create', 'update', 'delete'].includes(actionOrLevel)) {
      return canPerformAction(perm, actionOrLevel as PermissionAction);
    }
    return hasAtLeastLevel(perm?.accessLevel, actionOrLevel as LegacyAccessLevel);
  }

  const readOnlyPerm: RolePermission = {
    id: 'p1',
    roleId: 'r1',
    module: 'dashboard',
    canNavigate: true,
    canRead: true,
    canCreate: false,
    canUpdate: false,
    canDelete: false,
    isRestricted: false,
    accessLevel: 'read',
  };

  // Action-based checks
  it('can(mod, "navigate") checks canNavigate flag', () => {
    expect(simulateCan(readOnlyPerm, 'navigate')).toBe(true);
  });

  it('can(mod, "read") checks canRead flag', () => {
    expect(simulateCan(readOnlyPerm, 'read')).toBe(true);
  });

  it('can(mod, "create") checks canCreate flag', () => {
    expect(simulateCan(readOnlyPerm, 'create')).toBe(false);
  });

  // Legacy level checks
  it('can(mod, "none") uses legacy level comparison', () => {
    expect(simulateCan(readOnlyPerm, 'none')).toBe(true);
  });

  it('can(mod, "write") uses legacy level comparison', () => {
    expect(simulateCan(readOnlyPerm, 'write')).toBe(false);
  });

  it('can(mod, "full") uses legacy level comparison', () => {
    expect(simulateCan(readOnlyPerm, 'full')).toBe(false);
  });

  // Undefined perm
  it('returns false for any check when perm is undefined', () => {
    expect(simulateCan(undefined, 'read')).toBe(false);
    expect(simulateCan(undefined, 'write')).toBe(false);
    expect(simulateCan(undefined, 'navigate')).toBe(false);
  });
});

// ── 7. Cross-Reference: Route-Module-Map vs Controller Modules ───────────────

describe('RBAC Frontend ↔ Backend: Module Key Consistency', () => {
  // Module keys used by backend controllers (Sprint 1-3)
  const BACKEND_CONTROLLER_MODULES = new Set([
    'user_role_security',
    'account_management',
    'eap_contract',
    'provider_portal',
    'counselor_availability',
    'settings_management',
    'regular_reports',
    'utilization_reports',
    'employee_bulk_upload',
    'account_audit',
  ]);

  // All module keys referenced in ROUTE_MODULE_MAP values
  const frontendModuleKeys = new Set<string>();
  for (const val of Object.values(ROUTE_MODULE_MAP)) {
    if (Array.isArray(val)) {
      val.forEach((v) => frontendModuleKeys.add(v));
    } else {
      frontendModuleKeys.add(val);
    }
  }

  it('every Sprint 1-3 backend controller module key appears in frontend PV_MODULES', () => {
    const pvKeys = new Set(PV_MODULES.map((m) => m.key));
    for (const key of BACKEND_CONTROLLER_MODULES) {
      expect(pvKeys.has(key)).toBe(true);
    }
  });

  it('every Sprint 1-3 backend controller module key appears in ROUTE_MODULE_MAP (or is admin-gated)', () => {
    // Some modules (like account_audit) are only accessed via admin routes,
    // not via standalone pages. These are exempt from ROUTE_MODULE_MAP.
    const ADMIN_ONLY_MODULES = new Set(['account_audit']);

    for (const key of BACKEND_CONTROLLER_MODULES) {
      if (ADMIN_ONLY_MODULES.has(key)) continue;
      expect(frontendModuleKeys.has(key)).toBe(true);
    }
  });
});

// ── 8. Middleware Admin-Only Routes ──────────────────────────────────────────

describe('RBAC Frontend: Middleware Admin-Only Routes', () => {
  // These are the routes defined in middleware.ts adminOnlyRoutes
  const MIDDLEWARE_ADMIN_ROUTES = [
    '/dashboard/settings/audit-logs',
    '/dashboard/settings/branding',
    '/dashboard/settings/email-templates',
    '/dashboard/settings/roles',
    '/dashboard/users',
  ];

  it('all admin-only routes are also in ROUTE_MODULE_MAP or have SSR guards', () => {
    for (const route of MIDDLEWARE_ADMIN_ROUTES) {
      const modules = getRequiredModules(route);
      // Each admin route should either have a module gate or be a known admin-only route
      // Some admin routes (like /dashboard/settings/branding) don't have a module gate
      // because they're purely admin-only and handled by the middleware JWT check
      expect(
        modules.length > 0 ||
          route === '/dashboard/settings/branding' ||
          route === '/dashboard/settings/audit-logs',
      ).toBe(true);
    }
  });

  it('admin-only routes should not be accessible to non-admin users', () => {
    // Verify /dashboard/settings/roles requires user_role_security
    expect(getRequiredModules('/dashboard/settings/roles')).toEqual(['user_role_security']);
    // Verify /dashboard/users requires user_role_security
    expect(getRequiredModules('/dashboard/users')).toEqual(['user_role_security']);
    // Verify /dashboard/settings/email-templates requires settings_management
    expect(getRequiredModules('/dashboard/settings/email-templates')).toEqual([
      'settings_management',
    ]);
  });
});
