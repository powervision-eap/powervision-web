import {
  SPRINT,
  SPRINT_1_ROUTES,
  SPRINT_2_ROUTES,
  SPRINT_3_ROUTES,
  isRouteEnabled,
  getSprintLabel,
  SPRINT_LABELS,
} from '@/lib/sprint-config';

describe('sprint-config', () => {
  describe('constants', () => {
    it('SPRINT equals 3', () => {
      expect(SPRINT).toBe(3);
    });

    it('SPRINT_1_ROUTES is a Set', () => {
      expect(SPRINT_1_ROUTES).toBeInstanceOf(Set);
    });

    it('SPRINT_2_ROUTES is a Set', () => {
      expect(SPRINT_2_ROUTES).toBeInstanceOf(Set);
    });

    it('SPRINT_3_ROUTES is a Set', () => {
      expect(SPRINT_3_ROUTES).toBeInstanceOf(Set);
    });

    it('SPRINT_3_ROUTES has exactly 4 routes', () => {
      expect(SPRINT_3_ROUTES.size).toBe(4);
    });

    it('SPRINT_1_ROUTES has exactly 11 routes (immutable manifest check)', () => {
      // The 11 Sprint 1 routes:
      //   1. /dashboard
      //   2. /dashboard/users
      //   3. /dashboard/users/invite
      //   4. /dashboard/settings
      //   5. /dashboard/settings/profile
      //   6. /dashboard/settings/change-password
      //   7. /dashboard/settings/roles
      //   8. /dashboard/settings/audit-logs
      //   9. /dashboard/settings/email-templates
      //  10. /dashboard/settings/security/history
      //  11. /dashboard/settings/security/session-timeout  (TC-9.6)
      // Note: /dashboard/settings/branding is Sprint 2 — now in SPRINT_2_ROUTES.
      expect(SPRINT_1_ROUTES.size).toBe(11);
    });

    it('SPRINT_1_ROUTES contains /dashboard', () => {
      expect(SPRINT_1_ROUTES.has('/dashboard')).toBe(true);
    });

    it('SPRINT_1_ROUTES contains /dashboard/users', () => {
      expect(SPRINT_1_ROUTES.has('/dashboard/users')).toBe(true);
    });

    it('SPRINT_1_ROUTES contains /dashboard/settings/audit-logs', () => {
      expect(SPRINT_1_ROUTES.has('/dashboard/settings/audit-logs')).toBe(true);
    });

    it('SPRINT_1_ROUTES does NOT contain /dashboard/settings/branding (Sprint 2)', () => {
      expect(SPRINT_1_ROUTES.has('/dashboard/settings/branding')).toBe(false);
    });

    it('SPRINT_2_ROUTES contains /dashboard/settings/branding', () => {
      expect(SPRINT_2_ROUTES.has('/dashboard/settings/branding')).toBe(true);
    });

    it('SPRINT_2_ROUTES contains /dashboard/accounts', () => {
      expect(SPRINT_2_ROUTES.has('/dashboard/accounts')).toBe(true);
    });

    it('SPRINT_2_ROUTES contains /dashboard/providers (providers moved to Sprint 2)', () => {
      expect(SPRINT_2_ROUTES.has('/dashboard/providers')).toBe(true);
    });

    it('SPRINT_2_ROUTES contains /dashboard/providers/new', () => {
      expect(SPRINT_2_ROUTES.has('/dashboard/providers/new')).toBe(true);
    });

    it('SPRINT_2_ROUTES contains /dashboard/settings/service-codes', () => {
      expect(SPRINT_2_ROUTES.has('/dashboard/settings/service-codes')).toBe(true);
    });

    it('SPRINT_2_ROUTES contains /dashboard/settings/problem-categories', () => {
      expect(SPRINT_2_ROUTES.has('/dashboard/settings/problem-categories')).toBe(true);
    });

    it('SPRINT_1_ROUTES contains /dashboard/settings/email-templates', () => {
      expect(SPRINT_1_ROUTES.has('/dashboard/settings/email-templates')).toBe(true);
    });

    it('SPRINT_1_ROUTES contains /dashboard/settings/security/history', () => {
      expect(SPRINT_1_ROUTES.has('/dashboard/settings/security/history')).toBe(true);
    });

    it('SPRINT_1_ROUTES contains /dashboard/settings/security/session-timeout (TC-9.6)', () => {
      expect(SPRINT_1_ROUTES.has('/dashboard/settings/security/session-timeout')).toBe(true);
    });
  });

  describe('isRouteEnabled', () => {
    it('returns true for exact Sprint 1 route /dashboard', () => {
      expect(isRouteEnabled('/dashboard')).toBe(true);
    });

    it('returns true for exact Sprint 1 route /dashboard/users', () => {
      expect(isRouteEnabled('/dashboard/users')).toBe(true);
    });

    it('returns true for dynamic user route /dashboard/users/abc-123', () => {
      expect(isRouteEnabled('/dashboard/users/abc-123')).toBe(true);
    });

    it('returns true for nested dynamic user route /dashboard/users/abc-123/edit', () => {
      expect(isRouteEnabled('/dashboard/users/abc-123/edit')).toBe(true);
    });

    it('returns false for a route not in any sprint — /dashboard/cases', () => {
      expect(isRouteEnabled('/dashboard/cases')).toBe(false);
    });

    it('returns false for /accounts (root path not in any sprint)', () => {
      expect(isRouteEnabled('/accounts')).toBe(false);
    });

    // Sprint 2 routes
    it('returns true for /dashboard/accounts (Sprint 2)', () => {
      expect(isRouteEnabled('/dashboard/accounts')).toBe(true);
    });

    it('returns true for /dashboard/accounts/new (Sprint 2)', () => {
      expect(isRouteEnabled('/dashboard/accounts/new')).toBe(true);
    });

    it('returns true for dynamic account route /dashboard/accounts/abc-123', () => {
      expect(isRouteEnabled('/dashboard/accounts/abc-123')).toBe(true);
    });

    // Providers — moved to Sprint 2 (nav item sprint: 5 → 2)
    it('returns true for /dashboard/providers (Sprint 2)', () => {
      expect(isRouteEnabled('/dashboard/providers')).toBe(true);
    });

    it('returns true for /dashboard/providers/new (Sprint 2)', () => {
      expect(isRouteEnabled('/dashboard/providers/new')).toBe(true);
    });

    it('returns true for dynamic provider route /dashboard/providers/prov-456', () => {
      expect(isRouteEnabled('/dashboard/providers/prov-456')).toBe(true);
    });

    it('returns true for /dashboard/settings/branding (Sprint 2)', () => {
      expect(isRouteEnabled('/dashboard/settings/branding')).toBe(true);
    });

    it('returns true for /dashboard/settings/service-codes (Sprint 2)', () => {
      expect(isRouteEnabled('/dashboard/settings/service-codes')).toBe(true);
    });

    it('returns true for /dashboard/settings/problem-categories (Sprint 2)', () => {
      expect(isRouteEnabled('/dashboard/settings/problem-categories')).toBe(true);
    });

    it('returns true for /dashboard/reports (Sprint 2 hub page)', () => {
      expect(isRouteEnabled('/dashboard/reports')).toBe(true);
    });

    it('returns true for /dashboard/reports/user-summary (Sprint 2)', () => {
      expect(isRouteEnabled('/dashboard/reports/user-summary')).toBe(true);
    });

    it('returns true for /dashboard/reports/engagement (Sprint 2 catch-all)', () => {
      expect(isRouteEnabled('/dashboard/reports/engagement')).toBe(true);
    });

    it('returns true for /dashboard/reports/utilization (Sprint 2 catch-all)', () => {
      expect(isRouteEnabled('/dashboard/reports/utilization')).toBe(true);
    });

    it('returns true for /dashboard/reports/surveys (Sprint 2 catch-all)', () => {
      expect(isRouteEnabled('/dashboard/reports/surveys')).toBe(true);
    });

    it('returns true for /dashboard/settings/email-templates (now in Sprint 1)', () => {
      expect(isRouteEnabled('/dashboard/settings/email-templates')).toBe(true);
    });

    it('returns true for /dashboard/settings/security/session-timeout (TC-9.6)', () => {
      expect(isRouteEnabled('/dashboard/settings/security/session-timeout')).toBe(true);
    });

    it('returns false for completely unknown route', () => {
      expect(isRouteEnabled('/some/random/path')).toBe(false);
    });

    // PENDING_PAGE_ROUTES — registered in ROUTE_MODULE_MAP but page.tsx not yet built.
    // These must return false even though the broad /dashboard/reports/ prefix match
    // would otherwise enable them.
    it('returns false for /dashboard/reports/provider-audit (page not yet built)', () => {
      expect(isRouteEnabled('/dashboard/reports/provider-audit')).toBe(false);
    });

    it('returns false for /dashboard/reports/hotline-audit (page not yet built)', () => {
      expect(isRouteEnabled('/dashboard/reports/hotline-audit')).toBe(false);
    });

    it('returns false for /dashboard/contracts (not yet in ROUTE_MODULE_MAP, sprint:3)', () => {
      expect(isRouteEnabled('/dashboard/contracts')).toBe(false);
    });

    it('returns false for /dashboard/counselor-availability (page not yet built, sprint:4)', () => {
      expect(isRouteEnabled('/dashboard/counselor-availability')).toBe(false);
    });

    it('returns false for /dashboard/hotline/session-log (page not yet built, sprint:4)', () => {
      expect(isRouteEnabled('/dashboard/hotline/session-log')).toBe(false);
    });

    it('returns false for /dashboard/service-orders/session-log (page not yet built, sprint:5)', () => {
      expect(isRouteEnabled('/dashboard/service-orders/session-log')).toBe(false);
    });

    it('returns false for /dashboard/content-pages (deferred, no page or nav)', () => {
      expect(isRouteEnabled('/dashboard/content-pages')).toBe(false);
    });
  });

  describe('getSprintLabel', () => {
    it('returns the label for Phase 2', () => {
      expect(getSprintLabel(2)).toBe('Coming Soon · Phase 2');
    });

    it('returns the label for Phase 3', () => {
      expect(getSprintLabel(3)).toBe('Coming Soon · Phase 3');
    });

    it('returns a fallback template string for an unknown phase number (e.g., 99)', () => {
      expect(getSprintLabel(99)).toBe('Coming Soon · Phase 99');
    });

    it('returns a fallback template string for phase 0', () => {
      expect(getSprintLabel(0)).toBe('Coming Soon · Phase 0');
    });
  });

  describe('SPRINT_LABELS', () => {
    it('has labels for phases 2 through 8', () => {
      for (let s = 2; s <= 8; s++) {
        expect(SPRINT_LABELS[s]).toBe(`Coming Soon · Phase ${s}`);
      }
    });
  });
});
