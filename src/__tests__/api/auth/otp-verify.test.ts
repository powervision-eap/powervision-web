/**
 * @jest-environment node
 */
import { POST } from '@/app/api/auth/otp/verify/route';
import { NextRequest } from 'next/server';

describe('POST /api/auth/otp-verify', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  function createOtpRequest(body: Record<string, unknown>): NextRequest {
    return new NextRequest('http://localhost/api/auth/otp-verify', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  it('sets cookies on successful OTP verification with tokens', async () => {
    const mockResponse = {
      data: {
        accessToken: 'access-token-123',
        refreshToken: 'refresh-token-456',
        user: { id: '1', email: 'test@test.com', role: 'admin' },
      },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(mockResponse),
    });

    const request = createOtpRequest({
      otpSessionId: 'otp-session-123',
      code: '123456',
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data?.user).toBeDefined();

    const setCookieHeaders = response.headers.getSetCookie();
    const cookieString = setCookieHeaders.join('; ');

    expect(cookieString).toContain('auth-token');
    expect(cookieString).toContain('refresh-token');
    expect(cookieString).toContain('HttpOnly');
  });

  it('passes through backend error status', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      text: async () => JSON.stringify({ message: 'Invalid OTP code' }),
    });

    const request = createOtpRequest({
      otpSessionId: 'otp-session-123',
      code: '000000',
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
  });

  it('returns 503 on network error', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Connection refused'));

    const request = createOtpRequest({
      otpSessionId: 'otp-session-123',
      code: '123456',
    });

    const response = await POST(request);

    expect(response.status).toBe(503);
  });

  it('proxies request to backend OTP verification endpoint', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          data: {
            accessToken: 'token',
            refreshToken: 'refresh',
            user: { id: '1' },
          },
        }),
    });

    const request = createOtpRequest({
      otpSessionId: 'otp-session-123',
      code: '123456',
    });

    await POST(request);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/otp'),
      expect.objectContaining({
        method: 'POST',
      }),
    );
  });
});
