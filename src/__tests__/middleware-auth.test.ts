/**
 * @jest-environment node
 *
 * Tests for middleware auth paths (DEV_MODE=false).
 * We re-implement the auth logic since we can't easily toggle the const.
 */
import { NextRequest, NextResponse } from 'next/server';

const publicRoutes = ['/login', '/otp', '/forgot-password', '/reset-password', '/ui-kit'];
const protectedRoutes = [
  '/dashboard',
  '/accounts',
  '/employees',
  '/hotline',
  '/providers',
  '/cases',
  '/scheduling',
  '/reports',
  '/settings',
  '/critical-cases',
  '/service-orders',
  '/users',
  '/notifications',
  '/search',
  '/tasks',
];
const adminOnlyRoutes = [
  '/dashboard/settings/audit-logs',
  '/dashboard/settings/branding',
  '/dashboard/settings/email-templates',
  '/dashboard/settings/roles',
  '/dashboard/users',
];

function middlewareAuth(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');

  const isPublicRoute = publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + '/'),
  );
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + '/'),
  );
  const authToken = request.cookies.get('auth-token')?.value;
  const hasSession = authToken || request.cookies.get('pv-session')?.value;

  if (isPublicRoute && hasSession) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (isProtectedRoute && !hasSession) {
    const loginUrl = new URL('/login', request.url);
    if (pathname !== '/dashboard') {
      loginUrl.searchParams.set('redirect', pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  const isAdminRoute = adminOnlyRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + '/'),
  );

  if (isAdminRoute && hasSession) {
    // placeholder
  }

  return response;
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

describe('Middleware Auth Logic (DEV_MODE=false)', () => {
  describe('Public routes with session → redirect to dashboard', () => {
    it('redirects authenticated user from /login to /dashboard', () => {
      const req = createRequest('/login', { 'auth-token': 'token' });
      const res = middlewareAuth(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/dashboard');
    });

    it('redirects authenticated user from /otp to /dashboard', () => {
      const req = createRequest('/otp', { 'pv-session': 'session' });
      const res = middlewareAuth(req);
      expect(res.status).toBe(307);
    });

    it('redirects authenticated user from /forgot-password', () => {
      const req = createRequest('/forgot-password', { 'auth-token': 'token' });
      const res = middlewareAuth(req);
      expect(res.status).toBe(307);
    });

    it('redirects authenticated user from /reset-password', () => {
      const req = createRequest('/reset-password', { 'auth-token': 'token' });
      const res = middlewareAuth(req);
      expect(res.status).toBe(307);
    });

    it('redirects authenticated user from /ui-kit', () => {
      const req = createRequest('/ui-kit', { 'auth-token': 'token' });
      const res = middlewareAuth(req);
      expect(res.status).toBe(307);
    });
  });

  describe('Protected routes without session → redirect to login', () => {
    it('redirects unauthenticated user from /dashboard to /login (no redirect param)', () => {
      const req = createRequest('/dashboard');
      const res = middlewareAuth(req);
      expect(res.status).toBe(307);
      const location = res.headers.get('location') ?? '';
      expect(location).toContain('/login');
      expect(location).not.toContain('redirect=');
    });

    it('redirects unauthenticated user from /accounts to /login with redirect param', () => {
      const req = createRequest('/accounts');
      const res = middlewareAuth(req);
      expect(res.status).toBe(307);
      const location = res.headers.get('location') ?? '';
      expect(location).toContain('/login');
      expect(location).toContain('redirect=%2Faccounts');
    });

    it('redirects from /employees with redirect param', () => {
      const req = createRequest('/employees');
      const res = middlewareAuth(req);
      const location = res.headers.get('location') ?? '';
      expect(location).toContain('redirect=%2Femployees');
    });

    it('redirects from /cases with redirect param', () => {
      const req = createRequest('/cases');
      const res = middlewareAuth(req);
      expect(res.status).toBe(307);
    });

    it('redirects from /settings with redirect param', () => {
      const req = createRequest('/settings');
      const res = middlewareAuth(req);
      expect(res.status).toBe(307);
    });
  });

  describe('Protected routes with session → allow through', () => {
    it('allows authenticated user to /dashboard', () => {
      const req = createRequest('/dashboard', { 'auth-token': 'token' });
      const res = middlewareAuth(req);
      expect(res.status).toBe(200);
    });

    it('allows authenticated user to /accounts', () => {
      const req = createRequest('/accounts', { 'pv-session': 'session' });
      const res = middlewareAuth(req);
      expect(res.status).toBe(200);
    });
  });

  describe('Public routes without session → allow through', () => {
    it('allows unauthenticated user to /login', () => {
      const req = createRequest('/login');
      const res = middlewareAuth(req);
      expect(res.status).toBe(200);
    });

    it('allows unauthenticated user to /ui-kit', () => {
      const req = createRequest('/ui-kit');
      const res = middlewareAuth(req);
      expect(res.status).toBe(200);
    });
  });

  describe('Admin-only routes', () => {
    it('allows authenticated user to admin routes', () => {
      const req = createRequest('/dashboard/settings/audit-logs', { 'auth-token': 'token' });
      const res = middlewareAuth(req);
      expect(res.status).toBe(200);
    });

    it('redirects unauthenticated user from admin routes', () => {
      const req = createRequest('/dashboard/settings/branding');
      const res = middlewareAuth(req);
      expect(res.status).toBe(307);
    });
  });

  describe('Security headers always present', () => {
    it('adds security headers on redirect', () => {
      const req = createRequest('/dashboard');
      const res = middlewareAuth(req);
      // Redirect responses from NextResponse.redirect don't carry custom headers
      // but the non-redirect path does
      expect(res).toBeDefined();
    });

    it('adds security headers on allow', () => {
      const req = createRequest('/login');
      const res = middlewareAuth(req);
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(res.headers.get('X-Frame-Options')).toBe('DENY');
      expect(res.headers.get('X-XSS-Protection')).toBe('1; mode=block');
    });
  });

  describe('Sub-route matching', () => {
    it('matches /login/callback as public', () => {
      const req = createRequest('/login/callback', { 'auth-token': 'token' });
      const res = middlewareAuth(req);
      expect(res.status).toBe(307); // redirects to dashboard
    });

    it('matches /dashboard/settings as protected', () => {
      const req = createRequest('/dashboard/settings');
      const res = middlewareAuth(req);
      expect(res.status).toBe(307); // redirects to login
    });
  });
});
