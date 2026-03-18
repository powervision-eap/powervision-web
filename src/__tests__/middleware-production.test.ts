/**
 * @jest-environment node
 *
 * Tests for middleware with DEV_MODE=false (production-like auth checks).
 * Uses jest.isolateModules to re-import middleware with different env.
 *
 * Admin-route tests use `jose` SignJWT to produce properly signed tokens,
 * matching the real HS256 verification path introduced in Step 2 of the
 * middleware security hardening (jwtDecode → jwtVerify).
 */
import { NextRequest } from 'next/server';
import { SignJWT } from 'jose';

const TEST_JWT_SECRET = 'test-jwt-secret-32-chars-long-ok!';
const TEST_SECRET_BYTES = new TextEncoder().encode(TEST_JWT_SECRET);

/** Sign a JWT with the test secret (HS256). */
async function signTestJwt(payload: Record<string, unknown>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('1h')
    .sign(TEST_SECRET_BYTES);
}

function createRequest(path: string, cookies?: Record<string, string>): NextRequest {
  const req = new NextRequest(new URL(path, 'http://localhost'));
  if (cookies) {
    Object.entries(cookies).forEach(([key, value]) => {
      req.cookies.set(key, value);
    });
  }
  return req;
}

describe('Middleware (DEV_MODE=false)', () => {
  const origDevMode = process.env.NEXT_PUBLIC_DEV_MODE;
  const origJwtSecret = process.env.JWT_SECRET;

  beforeAll(() => {
    process.env.NEXT_PUBLIC_DEV_MODE = 'false';
    process.env.JWT_SECRET = TEST_JWT_SECRET;
  });

  afterAll(() => {
    if (origDevMode !== undefined) {
      process.env.NEXT_PUBLIC_DEV_MODE = origDevMode;
    } else {
      delete process.env.NEXT_PUBLIC_DEV_MODE;
    }
    if (origJwtSecret !== undefined) {
      process.env.JWT_SECRET = origJwtSecret;
    } else {
      delete process.env.JWT_SECRET;
    }
  });

  function getMiddleware(): (
    req: NextRequest,
  ) => ReturnType<typeof import('@/middleware').middleware> {
    let middlewareFn: (req: NextRequest) => ReturnType<typeof import('@/middleware').middleware>;
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-var-requires
      const mod = require('@/middleware') as typeof import('@/middleware');
      middlewareFn = mod.middleware;
    });
    return middlewareFn!;
  }

  describe('Public routes without session → allow through', () => {
    it('allows unauthenticated user to /login', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/login');
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });

    it('allows unauthenticated user to /ui-kit', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/ui-kit');
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });

    it('allows unauthenticated user to /forgot-password', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/forgot-password');
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });
  });

  describe('Public routes with session → redirect to dashboard', () => {
    it('redirects authenticated user from /login to /dashboard', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/login', { 'auth-token': 'token' });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/dashboard');
    });

    it('allows authenticated user to remain on /otp (OTP page has its own guard)', async () => {
      // /otp is exempted from the "redirect authenticated users away from public routes" rule.
      // The OTP page handles its own redirect (sends to /login if OTP flow is not active).
      const middleware = getMiddleware();
      const req = createRequest('/otp', { 'pv-session': 'session' });
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });

    it('redirects from /reset-password with auth cookie', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/reset-password', { 'auth-token': 'tok' });
      const res = await middleware(req);
      expect(res.status).toBe(307);
    });

    it('redirects from /login/callback (sub-route)', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/login/callback', { 'auth-token': 'tok' });
      const res = await middleware(req);
      expect(res.status).toBe(307);
    });
  });

  describe('Protected routes without session → redirect to login', () => {
    it('redirects unauthenticated user from /dashboard (no redirect param)', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/dashboard');
      const res = await middleware(req);
      expect(res.status).toBe(307);
      const location = res.headers.get('location') ?? '';
      expect(location).toContain('/login');
      expect(location).not.toContain('redirect=');
    });

    it('redirects unauthenticated user from /accounts with redirect param', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/accounts');
      const res = await middleware(req);
      expect(res.status).toBe(307);
      const location = res.headers.get('location') ?? '';
      expect(location).toContain('/login');
      expect(location).toContain('redirect=%2Faccounts');
    });

    it('redirects from /employees with redirect param', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/employees');
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('redirect=%2Femployees');
    });

    it('redirects from /cases', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/cases');
      const res = await middleware(req);
      expect(res.status).toBe(307);
    });

    it('redirects from /settings', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/settings');
      const res = await middleware(req);
      expect(res.status).toBe(307);
    });

    it('redirects from /reports', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/reports');
      const res = await middleware(req);
      expect(res.status).toBe(307);
    });
  });

  describe('Protected routes with session → allow through', () => {
    it('allows authenticated user to /dashboard', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/dashboard', { 'auth-token': 'token' });
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });

    it('allows with pv-session cookie', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/accounts', { 'pv-session': 'sess' });
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });
  });

  describe('Admin-only routes', () => {
    it('allows admin user to audit-logs route with valid signed JWT', async () => {
      const adminJwt = await signTestJwt({
        role: 'Super_Admin',
        adminAccess: true,
        sub: 'test-admin',
        email: 'admin@test.com',
      });
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/audit-logs', { 'auth-token': adminJwt });
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });

    it('allows InformationSystems_Admin user to audit-logs route', async () => {
      const superAdminJwt = await signTestJwt({
        role: 'InformationSystems_Admin',
        adminAccess: true,
        sub: 'test-superadmin',
        email: 'superadmin@test.com',
      });
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/audit-logs', { 'auth-token': superAdminJwt });
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });

    it('redirects unauthenticated user from admin route (branding) to login (Sprint 2 enabled)', async () => {
      // Branding is Sprint 2 — sprint gate passes, auth check fires → redirects to /login
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/branding');
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/login');
    });

    it('allows admin user to access branding route (Sprint 2 now enabled)', async () => {
      // Branding is in SPRINT_2_ROUTES — admin with valid JWT can access it
      const adminJwt = await signTestJwt({
        role: 'Super_Admin',
        adminAccess: true,
        sub: 'test-admin',
        email: 'admin@test.com',
      });
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/branding', { 'auth-token': adminJwt });
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });

    it('redirects non-admin user from branding route to dashboard (admin-only gate)', async () => {
      // Branding is admin-only — non-admin is blocked by adminOnlyRoutes check
      const employeeJwt = await signTestJwt({
        role: 'Regular_User',
        adminAccess: false,
        sub: 'test-employee',
        email: 'employee@test.com',
      });
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/branding', { 'auth-token': employeeJwt });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/dashboard');
    });

    it('allows email-templates route (now in Sprint 1)', async () => {
      // /dashboard/settings/email-templates is in SPRINT_1_ROUTES.
      // Admin users with valid auth can access this route.
      const adminJwt = await signTestJwt({
        role: 'Super_Admin',
        adminAccess: true,
        sub: 'test-admin',
        email: 'admin@test.com',
      });
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/email-templates', {
        'auth-token': adminJwt,
      });
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });

    it('redirects non-admin user from email-templates route to dashboard', async () => {
      const employeeJwt = await signTestJwt({
        role: 'EAPCounseling_Counselor',
        adminAccess: false,
        sub: 'test-counselor',
        email: 'counselor@test.com',
      });
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/email-templates', {
        'auth-token': employeeJwt,
      });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/dashboard');
    });

    it('allows admin user to users admin route', async () => {
      const adminJwt = await signTestJwt({
        role: 'Super_Admin',
        adminAccess: true,
        sub: 'test-admin',
        email: 'admin@test.com',
      });
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/users', { 'auth-token': adminJwt });
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });

    it('redirects non-admin authenticated user from admin route to dashboard', async () => {
      const employeeJwt = await signTestJwt({
        role: 'employee',
        adminAccess: false,
        sub: 'test-employee',
        email: 'employee@test.com',
      });
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/audit-logs', { 'auth-token': employeeJwt });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/dashboard');
    });

    it('redirects to login when JWT has invalid signature (tampered token)', async () => {
      const middleware = getMiddleware();
      // Craft a token with a bad signature
      const tamperedJwt =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9' +
        '.eyJyb2xlIjoiYWRtaW4iLCJzdWIiOiJhdHRhY2tlciIsImV4cCI6OTk5OTk5OTk5OX0' +
        '.bad-signature';
      const req = createRequest('/dashboard/settings/audit-logs', { 'auth-token': tamperedJwt });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/login');
    });

    it('redirects to /dashboard (not /login) when admin route has pv-session but no auth-token', async () => {
      // User has a session cookie but no JWT — role cannot be verified, redirect to dashboard
      // (not login, since they do have a session)
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/audit-logs', { 'pv-session': 'active' });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      const location = res.headers.get('location') ?? '';
      expect(location).toContain('/dashboard');
      expect(location).not.toContain('/login');
    });

    it('allows admin user to roles management route', async () => {
      const adminJwt = await signTestJwt({
        role: 'Super_Admin',
        adminAccess: true,
        sub: 'test-admin',
        email: 'admin@test.com',
      });
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/roles', { 'auth-token': adminJwt });
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });

    it('redirects non-admin user from roles management route to dashboard', async () => {
      const employeeJwt = await signTestJwt({
        role: 'Regular_User',
        adminAccess: false,
        sub: 'test-employee',
        email: 'employee@test.com',
      });
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/roles', { 'auth-token': employeeJwt });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/dashboard');
    });

    it.each([
      '/dashboard/settings/service-codes',
      '/dashboard/settings/problem-categories',
      '/dashboard/settings/reference-data',
      '/dashboard/settings/source-triggers',
    ])('allows admin user to access %s', async (route) => {
      const adminJwt = await signTestJwt({
        role: 'Super_Admin',
        adminAccess: true,
        sub: 'test-admin',
        email: 'admin@test.com',
      });
      const middleware = getMiddleware();
      const req = createRequest(route, { 'auth-token': adminJwt });
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });

    it.each([
      '/dashboard/settings/service-codes',
      '/dashboard/settings/problem-categories',
      '/dashboard/settings/reference-data',
      '/dashboard/settings/source-triggers',
    ])('redirects non-admin user from %s to dashboard', async (route) => {
      const nonAdminJwt = await signTestJwt({
        role: 'EAPCounseling_Counselor',
        adminAccess: false,
        sub: 'test-counselor',
        email: 'counselor@test.com',
      });
      const middleware = getMiddleware();
      const req = createRequest(route, { 'auth-token': nonAdminJwt });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/dashboard');
    });

    it('redirects to /login?session=invalid when JWT is missing required claims', async () => {
      // JWT missing required claims (sub, email, role) should redirect to login with session=invalid
      const incompleteJwt = await signTestJwt({
        role: 'Super_Admin',
        adminAccess: true,
        // Missing: sub, email
      });
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/audit-logs', { 'auth-token': incompleteJwt });
      const res = await middleware(req);
      expect(res.status).toBe(307);
      const location = res.headers.get('location') ?? '';
      expect(location).toContain('/login');
      expect(location).toContain('session=invalid');
    });

    it('redirects to /login with redirect param when JWT_SECRET is not set (fail-closed)', async () => {
      // Save and delete JWT_SECRET before isolateModules so the re-imported module
      // has the env var missing at both module-load and request-handler time.
      const savedSecret = process.env.JWT_SECRET;

      let res!: Awaited<ReturnType<typeof import('@/middleware').middleware>>;

      try {
        delete process.env.JWT_SECRET;

        let middlewareFn!: (
          req: NextRequest,
        ) => ReturnType<typeof import('@/middleware').middleware>;
        jest.isolateModules(() => {
          // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-var-requires
          const mod = require('@/middleware') as typeof import('@/middleware');
          middlewareFn = mod.middleware;
        });

        const adminJwt = await signTestJwt({
          role: 'Super_Admin',
          adminAccess: true,
          sub: 'test-admin',
          email: 'admin@test.com',
        });
        const req = createRequest('/dashboard/settings/audit-logs', { 'auth-token': adminJwt });
        res = await middlewareFn(req);
      } finally {
        // Always restore — even if the test body throws, subsequent tests stay intact
        if (savedSecret !== undefined) {
          process.env.JWT_SECRET = savedSecret;
        } else {
          delete process.env.JWT_SECRET;
        }
      }

      expect(res.status).toBe(307);
      const location = res.headers.get('location') ?? '';
      expect(location).toContain('/login');
      expect(location).toContain('redirect=');
    });
  });

  describe('Security headers still present', () => {
    it('adds security headers on allowed routes', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/login');
      const res = await middleware(req);
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(res.headers.get('X-Frame-Options')).toBe('DENY');
      expect(res.headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin');
      expect(res.headers.get('Cross-Origin-Resource-Policy')).toBe('same-origin');
    });
  });

  describe('Non-matching routes', () => {
    it('passes through unknown routes', async () => {
      const middleware = getMiddleware();
      const req = createRequest('/unknown');
      const res = await middleware(req);
      expect(res.status).toBe(200);
    });
  });
});
