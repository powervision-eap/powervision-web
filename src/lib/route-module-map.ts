/**
 * Maps dashboard page routes to their corresponding PV module key(s).
 *
 * Used by the dashboard layout's client-side module gate and by the sidebar
 * to check `canNavigate` permission for each page. If a route is not listed
 * here, it is not gated by module permissions (falls back to sprint gating +
 * adminOnly / staffOnly checks).
 *
 * Module keys must match `PV_MODULES[].key` in `src/lib/services/roles.ts`.
 *
 * ## Permission enforcement architecture
 *
 * Module-level permissions are enforced **client-side** in the dashboard
 * layout (`src/app/(dashboard)/layout.tsx`) via a `useEffect` redirect, NOT
 * in Edge middleware. This is an intentional architecture decision:
 *
 *   - The JWT payload contains `sub`, `email`, `role`, `roleId`, `adminAccess`,
 *     `cmsAccess`, `mobileAccess`, and `permissionsVersion` — but NOT the list
 *     of allowed modules. Embedding 30+ module flags in every JWT would bloat
 *     the token significantly.
 *   - Calling the backend from Edge Runtime middleware on every navigation adds
 *     latency and a hard runtime dependency.
 *   - The backend already blocks unauthorized data access via
 *     `@RequirePermission` decorators regardless of what the frontend shows.
 *     The remaining gap is UX-only: a user typing a URL directly would briefly
 *     see a loading skeleton before the client-side guard fires and redirects.
 *
 * Admin users (`adminAccess === true`) bypass the client-side module gate
 * entirely and always reach any sprint-enabled route.
 *
 * ## Multi-module routes
 *
 * A value may be an array — the user is allowed if they have `canNavigate` on
 * ANY listed module. This supports routes that serve multiple roles:
 *
 *   - `/dashboard/accounts` accepts `account_management` OR `eap_contract`
 *     until a dedicated `/dashboard/contracts` route is introduced (Sprint 3+).
 *     Once that route exists, add:
 *       '/dashboard/contracts': 'eap_contract',
 *     and revert the accounts entry to a plain string.
 *
 * Sub-routes inherit the parent's module requirement via prefix matching
 * (e.g. `/dashboard/accounts/new` inherits from `/dashboard/accounts`).
 */
// NOTE: /dashboard is intentionally NOT in this map. It is the landing page
// accessible to all CMS users (anyone with cmsAccess=true). Individual dashboard
// cards are gated by module permissions inside dashboard/page.tsx via the
// DashboardPanel component, not by route-level module guards.
export const ROUTE_MODULE_MAP: Record<string, string | string[]> = {
  // Accounts group
  '/dashboard/accounts': ['account_management', 'eap_contract'],

  // Employees group
  '/dashboard/employees': 'employee_bulk_upload',

  // Clinical group
  '/dashboard/providers': 'provider_portal',
  '/dashboard/cases': 'session_log',
  '/dashboard/critical-cases': 'critical_case',
  '/dashboard/scheduling': 'scheduler_portal',

  // Hotline group
  '/dashboard/hotline': 'hotline_portal',

  // Org services group
  '/dashboard/service-orders': 'org_services_portal',

  // Users & roles — admin area (also guarded by adminOnly in sidebar)
  '/dashboard/users': 'user_role_security',

  // Reports group
  '/dashboard/reports': 'regular_reports',
  '/dashboard/reports/account': 'utilization_reports',
  '/dashboard/reports/user-summary': 'regular_reports',
  '/dashboard/reports/financial': 'utilization_reports',
  '/dashboard/reports/utilization': 'utilization_reports',
  '/dashboard/reports/utilization-detailed': 'utilization_reports',
  '/dashboard/reports/engagement': 'regular_reports',
  '/dashboard/reports/survey-results': 'feedbacks',
  '/dashboard/reports/surveys': 'feedbacks',

  // Settings group — settings_management module
  '/dashboard/settings/service-codes': 'settings_management',
  '/dashboard/settings/problem-categories': 'settings_management',
  '/dashboard/settings/reference-data': 'settings_management',
  '/dashboard/settings/source-triggers': 'settings_management',

  // Settings group — user/role security
  '/dashboard/settings/roles': 'user_role_security',
  '/dashboard/settings/email-templates': 'user_role_security',

  // Settings group — audit logs
  '/dashboard/settings/audit-logs': 'account_audit',

  // Settings group — screenings config
  '/dashboard/settings/assessments': 'assessments',
};

/**
 * Return the list of PV module keys required to navigate to `pathname`.
 *
 * Resolution order:
 *  1. Exact match in `ROUTE_MODULE_MAP`
 *  2. Longest prefix match (sub-routes inherit the parent's gate)
 *  3. Returns `[]` if no match — the route is unprotected by module gating
 *
 * A non-empty result means the user must have `canNavigate` on at least
 * ONE of the returned modules. Admin users skip this check entirely.
 *
 * @example
 * getRequiredModules('/dashboard/accounts')      // ['account_management', 'eap_contract']
 * getRequiredModules('/dashboard/accounts/new')  // ['account_management', 'eap_contract']
 * getRequiredModules('/dashboard/users')         // []  (unprotected — admin-only via middleware)
 */
export function getRequiredModules(pathname: string): string[] {
  // 1. Exact match
  const exact = ROUTE_MODULE_MAP[pathname];
  if (exact !== undefined) {
    return Array.isArray(exact) ? exact : [exact];
  }

  // 2. Longest prefix match
  let bestKey = '';
  for (const key of Object.keys(ROUTE_MODULE_MAP)) {
    if (pathname.startsWith(key + '/') && key.length > bestKey.length) {
      bestKey = key;
    }
  }

  if (bestKey) {
    const match = ROUTE_MODULE_MAP[bestKey];
    if (match === undefined) return [];
    return Array.isArray(match) ? match : [match];
  }

  // 3. No match — route is not module-gated
  return [];
}
