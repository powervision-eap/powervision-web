import api from '@/lib/api';

// ── Permission types ──────────────────────────────────────────────────────────

/** Permission actions for checking access */
export type PermissionAction = 'navigate' | 'read' | 'create' | 'update' | 'delete';

/** Legacy 7-level access level (used by UI for backward compatibility) */
export const LEGACY_ACCESS_LEVELS = [
  'none',
  'restricted',
  'navigate',
  'read',
  'create',
  'write',
  'full',
] as const;
export type LegacyAccessLevel = (typeof LEGACY_ACCESS_LEVELS)[number];

/** @deprecated Use {@link LEGACY_ACCESS_LEVELS} instead. */
export const ACCESS_LEVELS = LEGACY_ACCESS_LEVELS;
export type AccessLevel = LegacyAccessLevel;

// ── Module definitions (PV Account Matrix) ────────────────────────────────────

export interface ModuleDef {
  key: string;
  label: string;
  platform: 'cms' | 'mobile';
  group?: string; // optional sub-group label
}

export const PV_MODULES: ModuleDef[] = [
  // ── CMS modules ─────────────────────────────────────────────────────────────
  { key: 'user_profile', label: 'User Profile', platform: 'cms', group: 'Administration' },
  {
    key: 'user_role_security',
    label: 'User Role Security',
    platform: 'cms',
    group: 'Administration',
  },
  {
    key: 'counselor_availability',
    label: 'Counselor / Provider Availability',
    platform: 'cms',
    group: 'Clinical',
  },
  { key: 'account_management', label: 'Account Management', platform: 'cms', group: 'Accounts' },
  { key: 'eap_contract', label: 'EAP Contract', platform: 'cms', group: 'Accounts' },
  {
    key: 'employee_bulk_upload',
    label: 'Employee Files Bulk Upload',
    platform: 'cms',
    group: 'Accounts',
  },
  { key: 'scheduler_portal', label: 'Scheduler Portal', platform: 'cms', group: 'Clinical' },
  { key: 'provider_portal', label: 'Provider Portal', platform: 'cms', group: 'Clinical' },
  { key: 'session_log', label: 'Session Log', platform: 'cms', group: 'Clinical' },
  { key: 'hotline_portal', label: 'Hotline Portal', platform: 'cms', group: 'Hotline' },
  { key: 'hotline_session_log', label: 'Hotline Session Log', platform: 'cms', group: 'Hotline' },
  { key: 'critical_case', label: 'Critical Case', platform: 'cms', group: 'Clinical' },
  {
    key: 'org_services_portal',
    label: 'Organizational Services Portal',
    platform: 'cms',
    group: 'Org Services',
  },
  {
    key: 'org_services_log',
    label: 'Org Services Session Log',
    platform: 'cms',
    group: 'Org Services',
  },
  {
    key: 'account_audit',
    label: 'Account Management Audit Trail',
    platform: 'cms',
    group: 'Audit',
  },
  {
    key: 'provider_audit',
    label: 'Provider Portal & Session Log Audit',
    platform: 'cms',
    group: 'Audit',
  },
  {
    key: 'hotline_audit',
    label: 'Hotline Portal & Session Log Audit',
    platform: 'cms',
    group: 'Audit',
  },
  { key: 'utilization_reports', label: 'Utilization Reports', platform: 'cms', group: 'Reports' },
  { key: 'regular_reports', label: 'Regular Reports', platform: 'cms', group: 'Reports' },
  { key: 'assessments', label: 'Screenings', platform: 'cms', group: 'Clinical' },
  { key: 'feedbacks', label: 'Feedbacks', platform: 'cms', group: 'Reports' },
  { key: 'dashboard', label: 'Dashboard', platform: 'cms', group: 'Administration' },
  { key: 'content_pages', label: 'Content Pages', platform: 'cms', group: 'Administration' },
  {
    key: 'settings_management',
    label: 'Settings Management',
    platform: 'cms',
    group: 'Administration',
  },
  // ── Mobile App modules ───────────────────────────────────────────────────────
  { key: 'mobile_client_portal', label: 'Client Portal', platform: 'mobile', group: 'Mobile' },
  { key: 'mobile_scheduler', label: 'Scheduler', platform: 'mobile', group: 'Mobile' },
  { key: 'mobile_client_history', label: 'Client History', platform: 'mobile', group: 'Mobile' },
  { key: 'mobile_feedback', label: 'Feedback', platform: 'mobile', group: 'Mobile' },
  { key: 'mobile_dashboard', label: 'Dashboard', platform: 'mobile', group: 'Mobile' },
  { key: 'mobile_reports', label: 'Reports', platform: 'mobile', group: 'Mobile' },
];

export const CMS_MODULES = PV_MODULES.filter((m) => m.platform === 'cms');
export const MOBILE_MODULES = PV_MODULES.filter((m) => m.platform === 'mobile');

/** Human-readable descriptions for each module, shown in the roles matrix UI */
export const MODULE_DESCRIPTIONS: Record<string, string> = {
  user_profile: 'View and manage personal profiles, credentials, and account settings',
  user_role_security: 'Configure system roles and module-level access permissions',
  counselor_availability: 'Manage counselor schedules, calendar, and availability windows',
  account_management: 'Manage corporate client accounts, contacts, and contracts',
  eap_contract: 'View and administer EAP service contracts and renewals',
  employee_bulk_upload: 'Import employee rosters via CSV/Excel for account setup',
  scheduler_portal: 'Schedule, assign, and manage counseling appointments',
  provider_portal: 'Manage counselor profiles, specializations, and credentials',
  session_log: 'Create, view, and manage counseling session records',
  hotline_portal: 'Handle inbound hotline calls and crisis intake',
  hotline_session_log: 'Log and review hotline session details and follow-ups',
  critical_case: 'Manage high-risk or escalated cases requiring urgent attention',
  org_services_portal: 'Coordinate organizational wellness programs and services',
  org_services_log: 'Track and review organizational service session records',
  account_audit: 'Review account management activity and change history',
  provider_audit: 'Review counselor activity logs and credential changes',
  hotline_audit: 'Review hotline call logs and quality metrics',
  utilization_reports: 'Generate usage and engagement reports for accounts',
  regular_reports: 'Access standard operational and compliance reports',
  assessments: 'Administer and review psychological screening tools',
  feedbacks: 'View client satisfaction and session feedback data',
  dashboard: 'Access the main operations dashboard and summary metrics',
  content_pages: 'Manage public-facing content pages, banners, and static site copy',
  settings_management:
    'Manage service codes, problem categories, category sets, and reference data',
  mobile_client_portal: 'Client self-service portal — appointments, resources, and messaging',
  mobile_scheduler: 'Book and manage counseling appointments from mobile',
  mobile_client_history: 'View session history and past appointments',
  mobile_feedback: 'Submit session and service feedback via mobile',
  mobile_dashboard: 'View mobile dashboard and personal wellness metrics',
  mobile_reports: 'Access personal reports and usage summaries from mobile',
};

// ── API types ─────────────────────────────────────────────────────────────────

/** CRUD flags stored in the database */
export interface RolePermissionFlags {
  id: string;
  roleId: string;
  module: string;
  canNavigate: boolean;
  canRead: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  isRestricted: boolean;
}

/** Permission with computed accessLevel for UI compatibility */
export interface RolePermission extends RolePermissionFlags {
  accessLevel: LegacyAccessLevel; // Computed from flags by backend
}

/** Convenience map: module key → full permission object */
export type PermissionMap = Record<string, RolePermission>;

export interface Role {
  id: string;
  name: string; // system key  e.g. 'EAPCounseling_Manager'
  displayName: string; // label       e.g. 'EAP Counseling Manager'
  description: string | null;
  isSystem: boolean;
  isActive: boolean;
  adminAccess: boolean;
  cmsAccess: boolean;
  mobileAccess: boolean;
  permissions?: RolePermission[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateRolePayload {
  name: string;
  displayName: string;
  description?: string;
  isActive?: boolean;
  adminAccess?: boolean;
  cmsAccess?: boolean;
  mobileAccess?: boolean;
}

export interface UpdateRolePayload {
  displayName?: string;
  description?: string;
  isActive?: boolean;
  adminAccess?: boolean;
  cmsAccess?: boolean;
  mobileAccess?: boolean;
}

export interface SetPermissionsPayload {
  permissions: Array<{
    module: string;
    canNavigate: boolean;
    canRead: boolean;
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
    isRestricted?: boolean;
  }>;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Build a PermissionMap from a raw RolePermission array */
export function buildPermissionMap(permissions: RolePermission[]): PermissionMap {
  const map: PermissionMap = {};
  for (const p of permissions) {
    map[p.module] = p;
  }
  return map;
}

/** Convert a PermissionMap back to the SetPermissions payload (flag-based, UAT #9) */
export function permissionMapToPayload(map: PermissionMap): SetPermissionsPayload {
  return {
    permissions: Object.entries(map)
      .filter(
        ([, perm]) =>
          perm.canNavigate || perm.canRead || perm.canCreate || perm.canUpdate || perm.canDelete,
      )
      .map(([module, perm]) => ({
        module,
        canNavigate: perm.canNavigate,
        canRead: perm.canRead,
        canCreate: perm.canCreate,
        canUpdate: perm.canUpdate,
        canDelete: perm.canDelete,
        isRestricted: perm.isRestricted,
      })),
  };
}

/** Check if a permission allows a specific action */
export function canPerformAction(
  perm: RolePermission | undefined,
  action: PermissionAction,
): boolean {
  if (!perm) return false;

  switch (action) {
    case 'navigate':
      return perm.canNavigate;
    case 'read':
      return perm.canRead;
    case 'create':
      return perm.canCreate;
    case 'update':
      return perm.canUpdate;
    case 'delete':
      return perm.canDelete;
    default:
      return false;
  }
}

/** Check if a permission is restricted to own records only */
export function isOwnOnly(perm: RolePermission | undefined): boolean {
  return perm?.isRestricted ?? false;
}

/** Hierarchy index — higher = more permissive (for legacy level checking) */
export function levelIndex(level: LegacyAccessLevel): number {
  return LEGACY_ACCESS_LEVELS.indexOf(level);
}

/** Check whether `current` legacy level satisfies `required` (backward compatibility) */
export function hasAtLeastLevel(
  current: LegacyAccessLevel | undefined,
  required: LegacyAccessLevel,
): boolean {
  return levelIndex(current ?? 'none') >= levelIndex(required);
}

// ── Service ───────────────────────────────────────────────────────────────────

export const rolesService = {
  list: (signal?: AbortSignal) => api.get<{ data: Role[] }>('/api/v1/roles', { signal }),

  getById: (id: string, signal?: AbortSignal) =>
    api.get<{ data: Role }>(`/api/v1/roles/${id}`, { signal }),

  create: (data: CreateRolePayload) => api.post<{ data: Role }>('/api/v1/roles', data),

  update: (id: string, data: UpdateRolePayload) =>
    api.patch<{ data: Role }>(`/api/v1/roles/${id}`, data),

  remove: (id: string) => api.delete(`/api/v1/roles/${id}`),

  getUserCount: (roleId: string, signal?: AbortSignal) =>
    api.get<{ data: { count: number } }>(`/api/v1/roles/${roleId}/user-count`, { signal }),

  getPermissions: (roleId: string, signal?: AbortSignal) =>
    api.get<{ data: RolePermission[] }>(`/api/v1/roles/${roleId}/permissions`, { signal }),

  /**
   * Fetch the current authenticated user's own role permissions.
   * Uses /roles/my-permissions which is accessible to ALL logged-in users
   * (not admin-only like /roles/:id/permissions).
   * This is what loadPermissions() must call — the id-based endpoint returns
   * 403 for non-admin users because it requires user_role_security:read.
   */
  getMyPermissions: (signal?: AbortSignal) =>
    api.get<{ data: RolePermission[] }>('/api/v1/roles/my-permissions', { signal }),

  setPermissions: (roleId: string, data: SetPermissionsPayload) =>
    api.post<{ data: RolePermission[] }>(`/api/v1/roles/${roleId}/permissions`, data),
};
