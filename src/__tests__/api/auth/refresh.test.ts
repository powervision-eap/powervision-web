/**
 * @jest-environment node
 */
import { POST } from '@/app/api/auth/refresh/route';
import { NextRequest } from 'next/server';

describe('POST /api/auth/refresh', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  function createRefreshRequest(cookies?: Record<string, string>): NextRequest {
    const req = new NextRequest('http://localhost/api/auth/refresh', {
      method: 'POST',
    });
    if (cookies) {
      Object.entries(cookies).forEach(([key, value]) => {
        req.cookies.set(key, value);
      });
    }
    return req;
  }

  it('returns 401 when refresh-token cookie is missing', async () => {
    const request = createRefreshRequest();

    const response = await POST(request);

    expect(response.status).toBe(401);
  });

  it('updates cookies on successful token refresh', async () => {
    const mockResponse = {
      data: {
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => Promise.resolve(JSON.stringify(mockResponse)),
    });

    const request = createRefreshRequest({
      'refresh-token': 'old-refresh-token',
    });

    const response = await POST(request);

    expect(response.status).toBe(200);

    const setCookieHeaders = response.headers.getSetCookie();
    const cookieString = setCookieHeaders.join('; ');

    expect(cookieString).toContain('auth-token');
    expect(cookieString).toContain('refresh-token');
    expect(cookieString).toContain('HttpOnly');

    const pvSessionCookie = setCookieHeaders.find((c) => c.startsWith('pv-session'));
    expect(pvSessionCookie).toContain('Max-Age=604800');
  });

  it('clears all cookies when backend rejects refresh token', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
      text: async () => Promise.resolve(JSON.stringify({ message: 'Invalid refresh token' })),
    });

    const request = createRefreshRequest({
      'refresh-token': 'expired-refresh-token',
    });

    const response = await POST(request);

    expect(response.status).toBe(401);

    const setCookieHeaders = response.headers.getSetCookie();
    const cookieString = setCookieHeaders.join('; ');

    expect(cookieString).toContain('auth-token');
    expect(cookieString).toContain('refresh-token');
    expect(cookieString).toContain('pv-session');
    expect(cookieString).toContain('Max-Age=0');
  });

  it('proxies refresh token to backend', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () =>
        Promise.resolve(
          JSON.stringify({
            data: {
              accessToken: 'new-token',
              refreshToken: 'new-refresh',
            },
          }),
        ),
    });

    const request = createRefreshRequest({
      'refresh-token': 'current-refresh-token',
    });

    await POST(request);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/refresh'),
      expect.objectContaining({
        method: 'POST',
      }),
    );
  });

  it('returns 503 on network error', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    const request = createRefreshRequest({
      'refresh-token': 'valid-refresh-token',
    });

    const response = await POST(request);

    expect(response.status).toBe(503);
  });

  it('handles successful refresh with only accessToken (no refreshToken rotation)', async () => {
    const mockResponse = {
      data: {
        accessToken: 'new-access-token-only',
      },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => Promise.resolve(JSON.stringify(mockResponse)),
    });

    const request = createRefreshRequest({
      'refresh-token': 'old-refresh-token',
    });

    const response = await POST(request);

    expect(response.status).toBe(200);

    const setCookieHeaders = response.headers.getSetCookie();
    const cookieString = setCookieHeaders.join('; ');

    expect(cookieString).toContain('auth-token');
    expect(cookieString).toContain('pv-session');
  });

  it('handles successful refresh with only refreshToken (no accessToken)', async () => {
    const mockResponse = {
      data: {
        refreshToken: 'new-refresh-token-only',
      },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => Promise.resolve(JSON.stringify(mockResponse)),
    });

    const request = createRefreshRequest({
      'refresh-token': 'old-refresh-token',
    });

    const response = await POST(request);

    expect(response.status).toBe(200);

    const setCookieHeaders = response.headers.getSetCookie();
    const cookieString = setCookieHeaders.join('; ');

    expect(cookieString).toContain('refresh-token');
    expect(cookieString).toContain('pv-session');
  });

  it('handles refresh response without data wrapper (flat response)', async () => {
    const mockResponse = {
      accessToken: 'new-access-token-flat',
      refreshToken: 'new-refresh-token-flat',
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => Promise.resolve(JSON.stringify(mockResponse)),
    });

    const request = createRefreshRequest({
      'refresh-token': 'old-refresh-token',
    });

    const response = await POST(request);

    expect(response.status).toBe(200);

    const setCookieHeaders = response.headers.getSetCookie();
    const cookieString = setCookieHeaders.join('; ');

    expect(cookieString).toContain('auth-token');
    expect(cookieString).toContain('refresh-token');
  });

  it('returns appropriate error message when backend error has no message field', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      text: async () => Promise.resolve(JSON.stringify({})),
    });

    const request = createRefreshRequest({
      'refresh-token': 'valid-refresh-token',
    });

    const response = await POST(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(500);
    expect(data.message).toBe('Token refresh failed');
  });
});
