/**
 * @jest-environment node
 */
/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { POST } from '@/app/api/auth/password/set-initial/route';
import { NextRequest } from 'next/server';

describe('POST /api/auth/password/set-initial', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  function createRequest(body: Record<string, unknown>): NextRequest {
    return new NextRequest('http://localhost/api/auth/password/set-initial', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  const successBackendBody = {
    data: {
      accessToken: 'access-token-xyz',
      refreshToken: 'refresh-token-xyz',
      user: { id: 'user-1', email: 'test@test.com' },
    },
  };

  it('returns 200 and sets auth cookies on valid first-login password set', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(successBackendBody),
    });

    const response = await POST(
      createRequest({ tempToken: 'temp-token-123', newPassword: 'NewPass123!' }),
    );

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.data.user).toEqual({ id: 'user-1', email: 'test@test.com' });
  });

  it('sets auth-token, refresh-token, and pv-session cookies on success', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(successBackendBody),
    });

    const response = await POST(
      createRequest({ tempToken: 'temp-token-123', newPassword: 'NewPass123!' }),
    );

    const setCookieHeader = response.headers.get('set-cookie') ?? '';
    expect(setCookieHeader).toContain('auth-token');
    expect(setCookieHeader).toContain('refresh-token');
    expect(setCookieHeader).toContain('pv-session');

    const pvSessionCookie = response.headers.getSetCookie().find((c) => c.startsWith('pv-session'));
    expect(pvSessionCookie).toContain('Max-Age=604800');
  });

  it('passes through 400 for invalid/expired temp token', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      text: async () => JSON.stringify({ message: 'Invalid or expired token' }),
    });

    const response = await POST(
      createRequest({ tempToken: 'bad-token', newPassword: 'NewPass123!' }),
    );

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.message).toBe('Invalid or expired token');
  });

  it('passes through 422 for weak password', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 422,
      text: async () => JSON.stringify({ message: 'Password too weak' }),
    });

    const response = await POST(
      createRequest({ tempToken: 'temp-token-123', newPassword: 'weak' }),
    );

    expect(response.status).toBe(422);
  });

  it('returns 503 on network error', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Connection refused'));

    const response = await POST(
      createRequest({ tempToken: 'temp-token-123', newPassword: 'NewPass123!' }),
    );

    expect(response.status).toBe(503);
    const body = await response.json();
    expect(body.message).toBe('Service unavailable');
  });

  it('proxies request body to backend set-initial-password endpoint', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(successBackendBody),
    });

    await POST(createRequest({ tempToken: 'temp-token-123', newPassword: 'NewPass123!' }));

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/set-initial-password'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      }),
    );
  });

  it('handles missing tokens in backend response (no cookies set for empty tokens)', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ data: { user: { id: 'u1' } } }), // no tokens
    });

    const response = await POST(
      createRequest({ tempToken: 'temp-token-123', newPassword: 'NewPass123!' }),
    );

    expect(response.status).toBe(200);
    // pv-session is always set; auth-token/refresh-token should NOT appear since tokens were absent
    const setCookieHeader = response.headers.get('set-cookie') ?? '';
    expect(setCookieHeader).not.toContain('auth-token=');
    expect(setCookieHeader).not.toContain('refresh-token=');
  });
});
