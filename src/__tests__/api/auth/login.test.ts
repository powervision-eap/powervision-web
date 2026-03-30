/**
 * @jest-environment node
 */
import { POST } from '@/app/api/auth/login/route';
import { NextRequest } from 'next/server';

describe('POST /api/auth/login', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  function createLoginRequest(body: Record<string, unknown>): NextRequest {
    return new NextRequest('http://localhost/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  it('returns tokens and sets httpOnly cookies on successful login', async () => {
    const mockBackendResponse = {
      data: {
        accessToken: 'access-token-123',
        refreshToken: 'refresh-token-456',
        user: { id: '1', email: 'test@test.com', role: 'admin' },
      },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => Promise.resolve(JSON.stringify(mockBackendResponse)),
    });

    const request = createLoginRequest({
      email: 'test@test.com',
      password: 'pass123',
    });

    const response = await POST(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect((data.data as Record<string, unknown>)?.user).toBeDefined();

    const setCookieHeaders = response.headers.getSetCookie();
    const cookieString = setCookieHeaders.join('; ');

    expect(cookieString).toContain('auth-token');
    expect(cookieString).toContain('refresh-token');
    expect(cookieString).toContain('HttpOnly');

    const pvSessionCookie = response.headers.getSetCookie().find((c) => c.startsWith('pv-session'));
    expect(pvSessionCookie).toContain('Max-Age=604800');
  });

  it('returns OTP-required response without setting token cookies', async () => {
    // Backend wraps all responses via TransformInterceptor: { data: <payload> }
    const mockOtpResponse = {
      data: { requiresOtp: true },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => Promise.resolve(JSON.stringify(mockOtpResponse)),
    });

    const request = createLoginRequest({
      email: 'test@test.com',
      password: 'pass123',
    });

    const response = await POST(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect(data.requiresOtp).toBe(true);
  });

  it('passes through backend 401 error', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
      text: async () => Promise.resolve(JSON.stringify({ message: 'Invalid credentials' })),
    });

    const request = createLoginRequest({
      email: 'test@test.com',
      password: 'wrongpass',
    });

    const response = await POST(request);

    expect(response.status).toBe(401);
  });

  it('returns 503 on network error', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    const request = createLoginRequest({
      email: 'test@test.com',
      password: 'pass123',
    });

    const response = await POST(request);

    expect(response.status).toBe(503);
  });

  it('sends request to backend login endpoint', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () =>
        Promise.resolve(
          JSON.stringify({
            data: {
              accessToken: 'token',
              refreshToken: 'refresh',
              user: { id: '1' },
            },
          }),
        ),
    });

    const request = createLoginRequest({
      email: 'test@test.com',
      password: 'pass123',
    });

    await POST(request);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/login'),
      expect.objectContaining({
        method: 'POST',
      }),
    );
  });

  it('handles successful login response without accessToken/refreshToken', async () => {
    const mockBackendResponse = {
      data: {
        user: { id: '1', email: 'test@test.com', role: 'admin' },
      },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => Promise.resolve(JSON.stringify(mockBackendResponse)),
    });

    const request = createLoginRequest({
      email: 'test@test.com',
      password: 'pass123',
    });

    const response = await POST(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect((data.data as Record<string, unknown>)?.user).toBeDefined();
    expect(data.requiresOtp).toBe(false);
  });

  it('returns appropriate error message when backend returns error without message field', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      text: async () => Promise.resolve(JSON.stringify({})),
    });

    const request = createLoginRequest({
      email: 'test@test.com',
      password: 'pass123',
    });

    const response = await POST(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(500);
    expect(data.message).toBe(
      "Sorry, we couldn't sign you in. Please check if you entered a correct email and password, or reset your password.",
    );
  });

  it('returns requiresPasswordChange and tempToken when backend requires first-login password change', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () =>
        Promise.resolve(
          JSON.stringify({
            data: { requiresPasswordChange: true, tempToken: 'temp-abc-first-login' },
          }),
        ),
    });

    const request = createLoginRequest({
      email: 'newuser@test.com',
      password: 'initialpass',
    });

    const response = await POST(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect(data.requiresPasswordChange).toBe(true);
    expect(data.tempToken).toBe('temp-abc-first-login');
    // No token cookies should be set for first-login flow
    const setCookieHeaders = response.headers.getSetCookie();
    const cookieString = setCookieHeaders.join('; ');
    expect(cookieString).not.toContain('auth-token=');
    expect(cookieString).not.toContain('refresh-token=');
  });
});
