/**
 * Phase Feature Gating Configuration
 *
 * Controls which routes are enabled based on the current phase.
 * Update SPRINT constant as development progresses.
 */

export const SPRINT = 3;

/**
 * Sprint 1 enabled routes
 */
export const SPRINT_1_ROUTES = new Set([
  '/dashboard',
  '/dashboard/users',
  '/dashboard/users/invite',
  '/dashboard/settings',
  '/dashboard/settings/profile',
  '/dashboard/settings/change-password',
  '/dashboard/settings/roles',
  '/dashboard/settings/audit-logs',
  '/dashboard/settings/email-templates',
  '/dashboard/settings/security/history',
  '/dashboard/settings/security/session-timeout',
]);

/**
 * Sprint 2 enabled routes
 */
export const SPRINT_2_ROUTES = new Set([
  '/dashboard/accounts',
  '/dashboard/accounts/new',
  '/dashboard/calendar',
  '/dashboard/providers',
  '/dashboard/providers/new',
  '/dashboard/settings/branding',
  '/dashboard/settings/service-codes',
  '/dashboard/settings/problem-categories',
  '/dashboard/reports', // reports hub page
  '/dashboard/reports/account',
  '/dashboard/reports/user-summary',
  '/dashboard/settings/reference-data',
  '/dashboard/settings/source-triggers',
]);

/**
 * Sprint 3 enabled routes
 */
export const SPRINT_3_ROUTES = new Set([
  '/dashboard/employees',
  '/dashboard/employees/new',
  '/dashboard/employees/export',
  '/dashboard/settings/integrations',
]);

/**
 * Routes whose module key is registered in ROUTE_MODULE_MAP but whose
 * page.tsx has not been built yet. These are explicitly excluded from
 * isRouteEnabled so the broad prefix matches below do not accidentally
 * enable routes that would return a Next.js 404 when navigated to directly.
 *
 * Remove a route from this set once its corresponding page.tsx is added.
 */
const PENDING_PAGE_ROUTES = new Set([
  '/dashboard/reports/provider-audit', // page.tsx not yet built — see ROUTE_MODULE_MAP
  '/dashboard/reports/hotline-audit', // page.tsx not yet built — see ROUTE_MODULE_MAP
  '/dashboard/contracts', // not yet in ROUTE_MODULE_MAP (TODO comment only); pre-blocking for sprint:4
  '/dashboard/counselor-availability', // no page.tsx; card exists in CounselingDashboard (sprint:4)
  '/dashboard/hotline/session-log', // no page.tsx; card exists in HotlineDashboard (sprint:4)
  '/dashboard/service-orders/session-log', // no page.tsx; card exists in AccountingDashboard (sprint:5)
  '/dashboard/content-pages', // no page.tsx, no nav, no card; deferred — see route-module-map.ts TODO
]);

/**
 * Check if a route is enabled in the current phase
 */
export function isRouteEnabled(href: string): boolean {
  // Explicitly disable routes whose page files have not been built yet.
  // Without this guard the broad /dashboard/reports/ prefix match below
  // would return true for these routes, causing a 404 on direct navigation.
  if (PENDING_PAGE_ROUTES.has(href)) return false;

  if (SPRINT_1_ROUTES.has(href)) return true;
  if (SPRINT_2_ROUTES.has(href)) return true;
  if (SPRINT_3_ROUTES.has(href)) return true;

  // Dynamic routes under /dashboard/users/
  if (href.startsWith('/dashboard/users/')) return true;

  // Dynamic routes under /dashboard/accounts/
  if (href.startsWith('/dashboard/accounts/')) return true;

  // Dynamic routes under /dashboard/providers/
  if (href.startsWith('/dashboard/providers/')) return true;

  // Dynamic routes under /dashboard/employees/
  if (href.startsWith('/dashboard/employees/')) return true;

  // Dynamic routes under /dashboard/reports/
  if (href.startsWith('/dashboard/reports/')) return true;

  // Sprint 2 settings
  if (href.startsWith('/dashboard/settings/service-codes')) return true;
  if (href.startsWith('/dashboard/settings/problem-categories')) return true;
  if (href.startsWith('/dashboard/settings/reference-data')) return true;
  if (href.startsWith('/dashboard/settings/source-triggers')) return true;

  // Sprint 3 settings
  if (href.startsWith('/dashboard/settings/email-templates/')) return true;
  if (href.startsWith('/dashboard/settings/integrations')) return true;

  return false;
}

/**
 * Phase labels for disabled features
 */
export const SPRINT_LABELS: Record<number, string> = {
  2: 'Coming Soon · Phase 2',
  3: 'Coming Soon · Phase 3',
  4: 'Coming Soon · Phase 4',
  5: 'Coming Soon · Phase 5',
  6: 'Coming Soon · Phase 6',
  7: 'Coming Soon · Phase 7',
  8: 'Coming Soon · Phase 8',
};

/**
 * Get sprint label for display
 */
export function getSprintLabel(sprint: number): string {
  return SPRINT_LABELS[sprint] || `Coming Soon · Phase ${sprint}`;
}
