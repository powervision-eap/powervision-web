/**
 * Maps dashboard page routes to their corresponding PV module key.
 *
 * Used by the dashboard and sidebar to check `canNavigate` permission
 * for each page. If a route is not listed here, it is not gated by
 * module permissions (falls back to sprint gating + adminOnly/staffOnly).
 *
 * Module keys must match `PV_MODULES[].key` in `src/lib/services/roles.ts`.
 *
 * TODO: wire this map up in middleware.ts for server-side permission checks
 * so unauthorized direct-URL navigation is blocked at the server layer.
 *
 * When wiring middleware.ts, note the following:
 *   - '/dashboard/accounts' is mapped to 'account_management'. Users who have
 *     only 'eap_contract' navigate permission (and see the "EAP Contracts"
 *     dashboard card) will be blocked by middleware unless the middleware is
 *     updated to also accept 'eap_contract' as a valid module for this route.
 *   - Once a dedicated /dashboard/contracts route is introduced (Sprint 3+),
 *     add the entry below and drop the dual-module check from middleware:
 *       '/dashboard/contracts': 'eap_contract',
 *
 * Module coverage notes for middleware wiring:
 *   - '/dashboard/employees'     → 'employee_bulk_upload'  (sidebar item, see layout.tsx:113)
 *   - '/dashboard/scheduling'    → 'scheduler_portal'      (already mapped below)
 *   - '/dashboard/critical-cases'→ 'critical_case'         (already mapped below)
 *   - '/dashboard/hotline'       → 'hotline_portal'        (already mapped below)
 */
export const ROUTE_MODULE_MAP: Record<string, string> = {
  // Accounts group
  '/dashboard/accounts': 'account_management',

  // Employees group
  '/dashboard/employees': 'employee_bulk_upload',

  // Clinical group
  '/dashboard/providers': 'provider_portal',
  '/dashboard/cases': 'session_log',
  '/dashboard/critical-cases': 'critical_case',
  '/dashboard/scheduling': 'scheduler_portal',

  // Hotline group
  '/dashboard/hotline': 'hotline_portal',

  // Reports group
  '/dashboard/reports': 'regular_reports',
  '/dashboard/reports/account': 'utilization_reports',
  '/dashboard/reports/user-summary': 'regular_reports',
  '/dashboard/reports/financial': 'utilization_reports',
};
