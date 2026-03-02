import {
  SPRINT,
  SPRINT_1_ROUTES,
  isRouteEnabled,
  getSprintLabel,
  SPRINT_LABELS,
} from '@/lib/sprint-config';

describe('sprint-config', () => {
  describe('constants', () => {
    it('SPRINT equals 1', () => {
      expect(SPRINT).toBe(1);
    });

    it('SPRINT_1_ROUTES is a Set', () => {
      expect(SPRINT_1_ROUTES).toBeInstanceOf(Set);
    });

    it('SPRINT_1_ROUTES has exactly 11 routes (immutable manifest check)', () => {
      // This assertion acts as a guard: if a route is accidentally added to or
      // removed from Sprint 1, this test will fail immediately — even before
      // a feature-specific isRouteEnabled() test would catch it.
      //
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
      // Note: /brand-review is a public route not gated by sprint middleware.
      // Note: /dashboard/settings/branding is Phase 2 — its own page shows "Coming Soon".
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

    it('SPRINT_1_ROUTES does NOT contain /dashboard/settings/branding (Phase 2)', () => {
      expect(SPRINT_1_ROUTES.has('/dashboard/settings/branding')).toBe(false);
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

    it('returns false for a route not in Sprint 1 — /dashboard/cases', () => {
      expect(isRouteEnabled('/dashboard/cases')).toBe(false);
    });

    it('returns false for /accounts (not in any Sprint 1 route)', () => {
      expect(isRouteEnabled('/accounts')).toBe(false);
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
