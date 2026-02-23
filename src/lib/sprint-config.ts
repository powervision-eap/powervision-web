/**
 * Sprint Feature Gating Configuration
 *
 * Controls which routes are enabled based on current sprint.
 * Update SPRINT constant as development progresses.
 */

export const SPRINT = 1;

/**
 * Sprint 1 enabled routes
 */
export const SPRINT_1_ROUTES = new Set([
  '/brand-review',
  '/dashboard',
  '/dashboard/users',
  '/dashboard/users/invite',
  '/dashboard/settings',
  '/dashboard/settings/profile',
  '/dashboard/settings/change-password',
  '/dashboard/settings/roles',
  '/dashboard/settings/audit-logs',
]);

/**
 * Check if a route is enabled in current sprint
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
 * Sprint labels for disabled features
 */
export const SPRINT_LABELS: Record<number, string> = {
  2: 'Coming Soon · Sprint 2',
  3: 'Coming Soon · Sprint 3',
  4: 'Coming Soon · Sprint 4',
  5: 'Coming Soon · Sprint 5',
  6: 'Coming Soon · Sprint 6',
  7: 'Coming Soon · Sprint 7',
  8: 'Coming Soon · Sprint 8',
};

/**
 * Get sprint label for display
 */
export function getSprintLabel(sprint: number): string {
  return SPRINT_LABELS[sprint] || `Coming Soon · Sprint ${sprint}`;
}
