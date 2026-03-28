/**
 * Page Access Audit — Every page.tsx must have at least one access control layer.
 *
 * Scans the filesystem for all page.tsx files under (dashboard)/dashboard/ and
 * verifies each one has at least one of:
 *   1. Module gate (ROUTE_MODULE_MAP entry or prefix match)
 *   2. Middleware admin JWT check (adminOnlyRoutes)
 *   3. SSR layout guard (assertAdminRole / assertPermission in co-located layout.tsx)
 *   4. Explicit user-accessible designation (personal settings, own profile, etc.)
 *
 * This test fails if ANY new page is added without a corresponding access gate,
 * preventing accidental security regressions.
 *
 * OWASP ASVS 4.2.1: The application must not display links to unauthorized functions.
 * SOC 2 CC6.1: Logical access controls restrict access to information assets.
 */
import * as fs from 'fs';
import * as path from 'path';
import { ROUTE_MODULE_MAP, getRequiredModules } from '@/lib/route-module-map';

// ── Helpers ─────────────────────────────────────────────────────────────────

const DASHBOARD_ROOT = path.resolve(__dirname, '../../app/(dashboard)/dashboard');

/** Recursively find all page.tsx files and return their route paths. */
function findAllPageRoutes(dir: string, base = '/dashboard'): string[] {
  const routes: string[] = [];
  if (!fs.existsSync(dir)) return routes;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      const childBase = base === '/dashboard' && entry.name === '.'
        ? '/dashboard'
        : `${base}/${entry.name}`;
      routes.push(...findAllPageRoutes(path.join(dir, entry.name), childBase));
    } else if (entry.name === 'page.tsx') {
      routes.push(base);
    }
  }
  return routes;
}

/** Check if a route has a co-located layout.tsx with an SSR guard. */
function hasLayoutGuard(route: string): string | null {
  // Walk from the page's directory up to dashboard root checking for layout.tsx
  const relativePath = route.replace('/dashboard', '');
  const segments = relativePath.split('/').filter(Boolean);

  for (let i = segments.length; i >= 0; i--) {
    const checkPath = path.join(DASHBOARD_ROOT, ...segments.slice(0, i), 'layout.tsx');
    if (fs.existsSync(checkPath)) {
      const content = fs.readFileSync(checkPath, 'utf-8');
      if (content.includes('assertAdminRole')) return 'assertAdminRole';
      if (content.includes('assertPermission')) {
        const match = content.match(/assertPermission\('(\w+)'/);
        return match ? `assertPermission(${match[1]})` : 'assertPermission';
      }
    }
  }
  return null;
}

// ── Constants ───────────────────────────────────────────────────────────────

/** Routes in middleware.ts adminOnlyRoutes */
const ADMIN_ONLY_ROUTES = [
  '/dashboard/settings/audit-logs',
  '/dashboard/settings/branding',
  '/dashboard/settings/email-templates',
  '/dashboard/settings/roles',
  '/dashboard/users',
];

/** Pages accessible to ALL authenticated CMS users (no module/admin gate needed). */
const USER_ACCESSIBLE_PAGES = new Set([
  '/dashboard',
  '/dashboard/calendar',
  '/dashboard/notifications',
  '/dashboard/search',
  '/dashboard/tasks',
  '/dashboard/design-system',
  '/dashboard/settings',
  '/dashboard/settings/profile',
  '/dashboard/settings/change-password',
  '/dashboard/settings/2fa',
  '/dashboard/settings/preferences/display',
  '/dashboard/settings/preferences/accessibility',
  '/dashboard/settings/preferences/layout',
  '/dashboard/settings/notifications/email',
  '/dashboard/settings/notifications/push',
  '/dashboard/settings/notifications/sms',
  '/dashboard/settings/security/history',
  '/dashboard/settings/security/sessions',
  '/dashboard/settings/security/api-keys',
]);

// ── Tests ───────────────────────────────────────────────────────────────────

describe('Page Access Audit — Every page must have access control', () => {
  const allPages = findAllPageRoutes(DASHBOARD_ROOT);

  it('discovers at least 90 pages (sanity check)', () => {
    expect(allPages.length).toBeGreaterThanOrEqual(90);
  });

  // Generate a test for EVERY page
  for (const route of allPages.sort()) {
    it(`${route} has at least one access control layer`, () => {
      const hasModuleGate = getRequiredModules(route).length > 0;
      const isAdminRoute = ADMIN_ONLY_ROUTES.some(
        (ar) => route === ar || route.startsWith(ar + '/'),
      );
      const layoutGuard = hasLayoutGuard(route);
      const isUserAccessible = USER_ACCESSIBLE_PAGES.has(route);

      const hasAnyGate = hasModuleGate || isAdminRoute || layoutGuard !== null || isUserAccessible;

      if (!hasAnyGate) {
        fail(
          `UNGATED PAGE: ${route} has no module gate, no admin middleware check, ` +
          `no SSR layout guard, and is not in the user-accessible list. ` +
          `Add it to ROUTE_MODULE_MAP, add an SSR layout guard, or explicitly ` +
          `mark it as user-accessible in this test.`,
        );
      }
    });
  }
});

describe('Route-Module-Map completeness', () => {
  it('every module-gated route uses a valid PV module key', () => {
    // Import PV_MODULES to cross-check
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PV_MODULES } = require('@/lib/services/roles');
    const validKeys = new Set(PV_MODULES.map((m: { key: string }) => m.key));

    for (const [route, moduleOrModules] of Object.entries(ROUTE_MODULE_MAP)) {
      const modules = Array.isArray(moduleOrModules) ? moduleOrModules : [moduleOrModules];
      for (const mod of modules) {
        expect(validKeys.has(mod)).toBe(true);
        if (!validKeys.has(mod)) {
          fail(`Route ${route} uses unknown module key: ${mod}`);
        }
      }
    }
  });

  it('no duplicate entries in ROUTE_MODULE_MAP', () => {
    const keys = Object.keys(ROUTE_MODULE_MAP);
    const unique = new Set(keys);
    expect(unique.size).toBe(keys.length);
  });
});

describe('Middleware adminOnlyRoutes coverage', () => {
  for (const route of ADMIN_ONLY_ROUTES) {
    it(`${route} also has an SSR layout guard (defense-in-depth)`, () => {
      const guard = hasLayoutGuard(route);
      expect(guard).not.toBeNull();
    });
  }
});

describe('SSR layout guards match ROUTE_MODULE_MAP modules', () => {
  const GUARD_MAP: Record<string, string> = {
    '/dashboard/settings/assessments': 'assessments',
    '/dashboard/settings/security/session-timeout': 'settings_management',
    '/dashboard/settings/integrations': 'settings_management',
    '/dashboard/settings/hr-dashboard': 'settings_management',
    '/dashboard/settings/problem-categories': 'settings_management',
    '/dashboard/settings/reference-data': 'settings_management',
    '/dashboard/settings/service-codes': 'settings_management',
    '/dashboard/settings/source-triggers': 'settings_management',
  };

  for (const [route, expectedModule] of Object.entries(GUARD_MAP)) {
    it(`${route} SSR guard checks ${expectedModule}`, () => {
      const guard = hasLayoutGuard(route);
      expect(guard).toContain(expectedModule);
    });

    it(`${route} ROUTE_MODULE_MAP matches SSR guard module`, () => {
      const modules = getRequiredModules(route);
      expect(modules).toContain(expectedModule);
    });
  }
});
