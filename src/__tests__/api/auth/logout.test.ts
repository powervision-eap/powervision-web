/**
 * @jest-environment node
 */
import { POST } from '@/app/api/auth/logout/route';
import { NextRequest } from 'next/server';

describe('POST /api/auth/logout', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  function createLogoutRequest(cookies?: Record<string, string>): NextRequest {
    const req = new NextRequest('http://localhost/api/auth/logout', {
      method: 'POST',
    });
    if (cookies) {
      Object.entries(cookies).forEach(([key, value]) => {
        req.cookies.set(key, value);
      });
    }
    return req;
  }

  it('clears all auth cookies on successful logout', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ message: 'Logged out' }),
    });

    const request = createLogoutRequest({
      'auth-token': 'test-token',
      'refresh-token': 'test-refresh',
      'pv-session': 'test-session',
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);

    const setCookieHeaders = response.headers.getSetCookie();
    const cookieString = setCookieHeaders.join('; ');

    expect(cookieString).toContain('auth-token');
    expect(cookieString).toContain('refresh-token');
    expect(cookieString).toContain('pv-session');
    expect(cookieString).toContain('Max-Age=0');
  });

  it('sends auth token to backend for logout notification', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ message: 'Logged out' }),
    });

    const request = createLogoutRequest({
      'auth-token': 'test-token-abc',
    });

    await POST(request);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/logout'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token-abc',
        }),
      }),
    );
  });

  it('still returns success even when backend errors', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Backend down'));

    const request = createLogoutRequest({
      'auth-token': 'test-token',
    });

    const response = await POST(request);

    expect(response.status).toBe(200);

    const setCookieHeaders = response.headers.getSetCookie();
    const cookieString = setCookieHeaders.join('; ');

    expect(cookieString).toContain('Max-Age=0');
  });

  it('returns success even without auth token cookie', async () => {
    const request = createLogoutRequest();

    const response = await POST(request);

    expect(response.status).toBe(200);
  });
});
