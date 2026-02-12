/**
 * @jest-environment node
 */
import { middleware } from '@/middleware';
import { NextRequest } from 'next/server';

describe('Middleware', () => {
  function createRequest(
    path: string,
    cookies?: Record<string, string>,
  ): NextRequest {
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

    it('adds X-XSS-Protection header', async () => {
      const request = createRequest('/dashboard');
      const response = await middleware(request);

      expect(response.headers.get('X-XSS-Protection')).toBe('1; mode=block');
    });

    it('includes all three security headers on every response', async () => {
      const request = createRequest('/login');
      const response = await middleware(request);

      expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(response.headers.get('X-Frame-Options')).toBe('DENY');
      expect(response.headers.get('X-XSS-Protection')).toBe('1; mode=block');
    });
  });

  describe('DEV_MODE behavior', () => {
    it('returns a response (not a redirect) for protected routes', async () => {
      const request = createRequest('/dashboard');
      const response = await middleware(request);

      // In DEV_MODE=true, should not redirect to login
      expect(response.status).not.toBe(307);
      expect(response.status).not.toBe(302);
    });

    it('returns a response for public routes', async () => {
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
    ];

    it.each(paths)('adds security headers for %s', async (path) => {
      const request = createRequest(path);
      const response = await middleware(request);

      expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(response.headers.get('X-Frame-Options')).toBe('DENY');
      expect(response.headers.get('X-XSS-Protection')).toBe('1; mode=block');
    });
  });
});
