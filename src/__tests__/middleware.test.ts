/**
 * @jest-environment node
 */
import { middleware, config } from '@/middleware';
import { NextRequest } from 'next/server';

describe('Middleware', () => {
  function createRequest(path: string, cookies?: Record<string, string>): NextRequest {
    const req = new NextRequest(new URL(path, 'http://localhost'));
    if (cookies) {
      Object.entries(cookies).forEach(([key, value]) => {
        req.cookies.set(key, value);
      });
    }
    return req;
  }

  describe('Security Headers', () => {
    it('adds X-Content-Type-Options header', async () => {
      const request = createRequest('/dashboard');
      const response = await middleware(request);
      expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    });

    it('adds X-Frame-Options header', async () => {
      const request = createRequest('/dashboard');
      const response = await middleware(request);
      expect(response.headers.get('X-Frame-Options')).toBe('DENY');
    });

    it('adds Cross-Origin-Opener-Policy header', async () => {
      const request = createRequest('/dashboard');
      const response = await middleware(request);
      expect(response.headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin');
    });

    it('adds Cross-Origin-Resource-Policy header', async () => {
      const request = createRequest('/dashboard');
      const response = await middleware(request);
      expect(response.headers.get('Cross-Origin-Resource-Policy')).toBe('same-origin');
    });

    it('does not include deprecated X-XSS-Protection header', async () => {
      const request = createRequest('/dashboard');
      const response = await middleware(request);
      expect(response.headers.get('X-XSS-Protection')).toBeNull();
    });

    it('includes all security headers on every response', async () => {
      const request = createRequest('/login');
      const response = await middleware(request);
      expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(response.headers.get('X-Frame-Options')).toBe('DENY');
      expect(response.headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin');
      expect(response.headers.get('Cross-Origin-Resource-Policy')).toBe('same-origin');
    });
  });

  describe('DEV_MODE behavior', () => {
    it('redirects unauthenticated users from protected routes to login', async () => {
      const request = createRequest('/dashboard');
      const response = await middleware(request);
      expect(response.status).toBe(307);
    });

    it('returns a response for public routes when unauthenticated', async () => {
      const request = createRequest('/login');
      const response = await middleware(request);
      expect(response.status).not.toBe(307);
      expect(response.status).not.toBe(302);
    });

    it('returns a response for API routes', async () => {
      const request = createRequest('/api/health');
      const response = await middleware(request);
      expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    });

    it('handles root path', async () => {
      const request = createRequest('/');
      const response = await middleware(request);
      expect(response).toBeDefined();
      expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    });
  });

  describe('Various route paths', () => {
    const paths = [
      '/dashboard',
      '/accounts',
      '/employees',
      '/hotline',
      '/providers',
      '/cases',
      '/scheduling',
      '/reports',
      '/settings',
      '/login',
      '/forgot-password',
      '/otp',
      '/reset-password',
      '/ui-kit',
      '/critical-cases',
      '/service-orders',
      '/users',
      '/notifications',
      '/search',
      '/tasks',
    ];

    it.each(paths)('adds security headers for %s', async (path) => {
      const request = createRequest(path);
      const response = await middleware(request);
      expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(response.headers.get('X-Frame-Options')).toBe('DENY');
      expect(response.headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin');
      expect(response.headers.get('Cross-Origin-Resource-Policy')).toBe('same-origin');
    });
  });

  describe('Nested route paths', () => {
    it('handles sub-routes of protected paths', async () => {
      const request = createRequest('/dashboard/settings/audit-logs');
      const response = await middleware(request);
      expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    });

    it('handles admin-only sub-routes', async () => {
      const request = createRequest('/dashboard/settings/branding');
      const response = await middleware(request);
      expect(response.headers.get('X-Frame-Options')).toBe('DENY');
    });

    it('handles deeply nested paths', async () => {
      const request = createRequest('/dashboard/settings/email-templates');
      const response = await middleware(request);
      expect(response.status).toBe(307);
    });

    it('handles unknown paths gracefully', async () => {
      const request = createRequest('/unknown-path');
      const response = await middleware(request);
      expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    });
  });

  describe('Cookie handling', () => {
    it('handles requests with auth-token cookie', async () => {
      const request = createRequest('/dashboard', { 'auth-token': 'test-token' });
      const response = await middleware(request);
      expect(response.status).not.toBe(307);
    });

    it('redirects authenticated user from public route to dashboard when pv-session cookie present', async () => {
      const request = createRequest('/login', { 'pv-session': 'session-token' });
      const response = await middleware(request);
      expect(response.status).toBe(307);
    });

    it('allows authenticated user with only refresh-token cookie to protected route', async () => {
      const request = createRequest('/dashboard', { 'refresh-token': 'valid-refresh' });
      const response = await middleware(request);
      expect(response.status).not.toBe(307);
    });

    it('handles requests without cookies', async () => {
      const request = createRequest('/dashboard');
      const response = await middleware(request);
      expect(response).toBeDefined();
    });
  });

  describe('Config export', () => {
    it('exports a config with matcher array', () => {
      expect(config).toBeDefined();
      expect(config.matcher).toBeDefined();
      expect(Array.isArray(config.matcher)).toBe(true);
      expect(config.matcher.length).toBeGreaterThan(0);
    });

    it('matcher excludes static files and api routes', () => {
      const matcherStr = config.matcher[0];
      expect(matcherStr).toContain('_next/static');
      expect(matcherStr).toContain('favicon.ico');
      expect(matcherStr).toContain('api');
    });
  });
});
