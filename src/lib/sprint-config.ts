/**
 * Phase Feature Gating Configuration
 *
 * Controls which routes are enabled based on the current phase.
 * Update SPRINT constant as development progresses.
 */

export const SPRINT = 2;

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
 * Check if a route is enabled in the current phase
 */
export function isRouteEnabled(href: string): boolean {
  if (SPRINT_1_ROUTES.has(href)) return true;
  if (SPRINT_2_ROUTES.has(href)) return true;

  // Dynamic routes under /dashboard/users/
  if (href.startsWith('/dashboard/users/')) return true;

  // Dynamic routes under /dashboard/accounts/
  if (href.startsWith('/dashboard/accounts/')) return true;

  // Dynamic routes under /dashboard/providers/
  if (href.startsWith('/dashboard/providers/')) return true;

  // Dynamic routes under /dashboard/reports/
  if (href.startsWith('/dashboard/reports/')) return true;

  // Sprint 2 settings
  if (href.startsWith('/dashboard/settings/service-codes')) return true;
  if (href.startsWith('/dashboard/settings/problem-categories')) return true;
  if (href.startsWith('/dashboard/settings/reference-data')) return true;
  if (href.startsWith('/dashboard/settings/source-triggers')) return true;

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
