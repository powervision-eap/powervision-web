/**
 * @jest-environment node
 */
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

  it('happy path: returns user and sets httpOnly token cookies and non-httpOnly pv-session', async () => {
    const mockUser = { id: 'user-1', email: 'admin@test.com', role: 'admin' };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () =>
        Promise.resolve(
          JSON.stringify({
            data: {
              accessToken: 'access-token-xyz',
              refreshToken: 'refresh-token-xyz',
              user: mockUser,
            },
          }),
        ),
    });

    const request = createRequest({
      tempToken: 'first-login-temp-token',
      newPassword: 'NewSecurePass123!',
    });

    const response = await POST(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect((data.data as Record<string, unknown>)?.user).toEqual(mockUser);

    const setCookieHeaders = response.headers.getSetCookie();

    // Auth tokens should be httpOnly
    const authTokenCookie = setCookieHeaders.find((h) => h.startsWith('auth-token='));
    const refreshTokenCookie = setCookieHeaders.find((h) => h.startsWith('refresh-token='));
    expect(authTokenCookie).toBeDefined();
    expect(refreshTokenCookie).toBeDefined();
    expect(authTokenCookie).toContain('HttpOnly');
    expect(refreshTokenCookie).toContain('HttpOnly');

    // pv-session must be present and must NOT be httpOnly (middleware must read it client-side)
    const pvSessionCookie = setCookieHeaders.find((h) => h.startsWith('pv-session='));
    expect(pvSessionCookie).toBeDefined();
    expect(pvSessionCookie).toContain('pv-session=active');
    expect(pvSessionCookie).not.toContain('HttpOnly');
  });

  it('returns error status when backend responds with non-ok (with message)', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      text: async () => Promise.resolve(JSON.stringify({ message: 'Token expired or invalid' })),
    });

    const request = createRequest({ tempToken: 'bad-token', newPassword: 'pass' });

    const response = await POST(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(400);
    expect(data.message).toBe('Token expired or invalid');
  });

  it('returns fallback error message when backend error has no message field', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 422,
      text: async () => Promise.resolve(JSON.stringify({})),
    });

    const request = createRequest({ tempToken: 'bad-token', newPassword: 'pass' });

    const response = await POST(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(422);
    expect(data.message).toBe('Failed to set password');
  });

  it('returns 200 with user but does not set token cookies when tokens are absent', async () => {
    const mockUser = { id: 'user-2', email: 'user@test.com', role: 'employee' };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => Promise.resolve(JSON.stringify({ data: { user: mockUser } })),
    });

    const request = createRequest({ tempToken: 'some-token', newPassword: 'pass' });

    const response = await POST(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect((data.data as Record<string, unknown>)?.user).toEqual(mockUser);

    // Without tokens, auth-token and refresh-token cookies should NOT be set
    const setCookieHeaders = response.headers.getSetCookie();
    const cookieNames = setCookieHeaders.map((h) => h.split('=')[0]);
    expect(cookieNames).not.toContain('auth-token');
    expect(cookieNames).not.toContain('refresh-token');

    // pv-session=active should still be set regardless of token presence
    const pvSessionCookie = setCookieHeaders.find((h) => h.startsWith('pv-session='));
    expect(pvSessionCookie).toBeDefined();
    expect(pvSessionCookie).toContain('pv-session=active');
  });

  it('returns 503 when fetch throws a network error', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('ECONNREFUSED'));

    const request = createRequest({ tempToken: 'some-token', newPassword: 'pass' });

    const response = await POST(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(503);
    expect(data.message).toBe('Service unavailable');
  });

  it('sends POST to the correct backend endpoint with correct headers and body', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () =>
        Promise.resolve(
          JSON.stringify({
            data: { accessToken: 'tok', refreshToken: 'ref', user: { id: '1' } },
          }),
        ),
    });

    const body = { tempToken: 'the-temp-token', newPassword: 'Pass123!' };
    const request = createRequest(body);
    await POST(request);

    /* eslint-disable @typescript-eslint/no-unsafe-assignment */
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/set-initial-password'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(body),
      }),
    );
    /* eslint-enable @typescript-eslint/no-unsafe-assignment */
  });
});
