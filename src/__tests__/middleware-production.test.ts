/**
 * @jest-environment node
 *
 * Tests for middleware with DEV_MODE=false (production-like auth checks).
 * Uses jest.isolateModules to re-import middleware with different env.
 */
import { NextRequest } from 'next/server';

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
  const origEnv = process.env.NEXT_PUBLIC_DEV_MODE;

  beforeAll(() => {
    process.env.NEXT_PUBLIC_DEV_MODE = 'false';
  });

  afterAll(() => {
    if (origEnv !== undefined) {
      process.env.NEXT_PUBLIC_DEV_MODE = origEnv;
    } else {
      delete process.env.NEXT_PUBLIC_DEV_MODE;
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
    it('allows unauthenticated user to /login', () => {
      const middleware = getMiddleware();
      const req = createRequest('/login');
      const res = middleware(req);
      expect(res.status).toBe(200);
    });

    it('allows unauthenticated user to /ui-kit', () => {
      const middleware = getMiddleware();
      const req = createRequest('/ui-kit');
      const res = middleware(req);
      expect(res.status).toBe(200);
    });

    it('allows unauthenticated user to /forgot-password', () => {
      const middleware = getMiddleware();
      const req = createRequest('/forgot-password');
      const res = middleware(req);
      expect(res.status).toBe(200);
    });
  });

  describe('Public routes with session → redirect to dashboard', () => {
    it('redirects authenticated user from /login to /dashboard', () => {
      const middleware = getMiddleware();
      const req = createRequest('/login', { 'auth-token': 'token' });
      const res = middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/dashboard');
    });

    it('allows authenticated user to remain on /otp (OTP page has its own guard)', () => {
      // /otp is exempted from the "redirect authenticated users away from public routes" rule.
      // The OTP page handles its own redirect (sends to /login if OTP flow is not active).
      const middleware = getMiddleware();
      const req = createRequest('/otp', { 'pv-session': 'session' });
      const res = middleware(req);
      expect(res.status).toBe(200);
    });

    it('redirects from /reset-password with auth cookie', () => {
      const middleware = getMiddleware();
      const req = createRequest('/reset-password', { 'auth-token': 'tok' });
      const res = middleware(req);
      expect(res.status).toBe(307);
    });

    it('redirects from /login/callback (sub-route)', () => {
      const middleware = getMiddleware();
      const req = createRequest('/login/callback', { 'auth-token': 'tok' });
      const res = middleware(req);
      expect(res.status).toBe(307);
    });
  });

  describe('Protected routes without session → redirect to login', () => {
    it('redirects unauthenticated user from /dashboard (no redirect param)', () => {
      const middleware = getMiddleware();
      const req = createRequest('/dashboard');
      const res = middleware(req);
      expect(res.status).toBe(307);
      const location = res.headers.get('location') ?? '';
      expect(location).toContain('/login');
      expect(location).not.toContain('redirect=');
    });

    it('redirects unauthenticated user from /accounts with redirect param', () => {
      const middleware = getMiddleware();
      const req = createRequest('/accounts');
      const res = middleware(req);
      expect(res.status).toBe(307);
      const location = res.headers.get('location') ?? '';
      expect(location).toContain('/login');
      expect(location).toContain('redirect=%2Faccounts');
    });

    it('redirects from /employees with redirect param', () => {
      const middleware = getMiddleware();
      const req = createRequest('/employees');
      const res = middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('redirect=%2Femployees');
    });

    it('redirects from /cases', () => {
      const middleware = getMiddleware();
      const req = createRequest('/cases');
      const res = middleware(req);
      expect(res.status).toBe(307);
    });

    it('redirects from /settings', () => {
      const middleware = getMiddleware();
      const req = createRequest('/settings');
      const res = middleware(req);
      expect(res.status).toBe(307);
    });

    it('redirects from /reports', () => {
      const middleware = getMiddleware();
      const req = createRequest('/reports');
      const res = middleware(req);
      expect(res.status).toBe(307);
    });
  });

  describe('Protected routes with session → allow through', () => {
    it('allows authenticated user to /dashboard', () => {
      const middleware = getMiddleware();
      const req = createRequest('/dashboard', { 'auth-token': 'token' });
      const res = middleware(req);
      expect(res.status).toBe(200);
    });

    it('allows with pv-session cookie', () => {
      const middleware = getMiddleware();
      const req = createRequest('/accounts', { 'pv-session': 'sess' });
      const res = middleware(req);
      expect(res.status).toBe(200);
    });
  });

  describe('Admin-only routes', () => {
    // Valid JWT with role=admin for middleware JWT decode checks (signature not verified by jwtDecode)
    const ADMIN_JWT =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9' +
      '.eyJyb2xlIjoiYWRtaW4iLCJzdWIiOiJ0ZXN0LWFkbWluIiwiZXhwIjo5OTk5OTk5OTk5fQ' +
      '.test-signature';

    it('allows admin user to audit-logs route', () => {
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/audit-logs', { 'auth-token': ADMIN_JWT });
      const res = middleware(req);
      expect(res.status).toBe(200);
    });

    it('redirects unauthenticated user from admin route to login', () => {
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/branding');
      const res = middleware(req);
      expect(res.status).toBe(307);
    });

    it('blocks email-templates route (sprint-gated — not in Sprint 1)', () => {
      // /dashboard/settings/email-templates is not in SPRINT_1_ROUTES.
      // The sprint gate redirects to /dashboard BEFORE admin role is checked.
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/email-templates', {
        'auth-token': ADMIN_JWT,
      });
      const res = middleware(req);
      expect(res.status).toBe(307);
    });

    it('allows admin user to users admin route', () => {
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/users', { 'auth-token': ADMIN_JWT });
      const res = middleware(req);
      expect(res.status).toBe(200);
    });

    it('redirects non-admin authenticated user from admin route to dashboard', () => {
      // Valid JWT with role=employee (not admin)
      const EMPLOYEE_JWT =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9' +
        '.eyJyb2xlIjoiZW1wbG95ZWUiLCJzdWIiOiJ0ZXN0IiwiZXhwIjo5OTk5OTk5OTk5fQ' +
        '.test-signature';
      const middleware = getMiddleware();
      const req = createRequest('/dashboard/settings/audit-logs', { 'auth-token': EMPLOYEE_JWT });
      const res = middleware(req);
      expect(res.status).toBe(307);
    });
  });

  describe('Security headers still present', () => {
    it('adds security headers on allowed routes', () => {
      const middleware = getMiddleware();
      const req = createRequest('/login');
      const res = middleware(req);
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(res.headers.get('X-Frame-Options')).toBe('DENY');
      expect(res.headers.get('X-XSS-Protection')).toBe('1; mode=block');
    });
  });

  describe('Non-matching routes', () => {
    it('passes through unknown routes', () => {
      const middleware = getMiddleware();
      const req = createRequest('/unknown');
      const res = middleware(req);
      expect(res.status).toBe(200);
    });
  });
});
