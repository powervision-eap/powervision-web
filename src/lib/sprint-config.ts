/**
 * Phase Feature Gating Configuration
 *
 * Controls which routes are enabled based on the current phase.
 * Update SPRINT constant as development progresses.
 */

export const SPRINT = 1;

/**
 * Sprint 1 enabled routes
 */
export const SPRINT_1_ROUTES = new Set([
  // Note: /brand-review is a public route (not gated by sprint middleware)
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
 * Check if a route is enabled in the current phase
 *
 * Uses exact match for defined routes + prefix match for dynamic user routes
 */
export function isRouteEnabled(href: string): boolean {
  // Check exact match
  if (SPRINT_1_ROUTES.has(href)) return true;

  // Allow dynamic routes under /dashboard/users/ (e.g., /dashboard/users/[id], /dashboard/users/[id]/edit)
  // This enables user detail/edit pages which are part of Sprint 1
  if (href.startsWith('/dashboard/users/')) {
    return true;
  }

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
