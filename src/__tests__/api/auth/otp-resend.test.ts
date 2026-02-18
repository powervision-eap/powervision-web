/**
 * @jest-environment node
 */
/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { POST } from '@/app/api/auth/otp/resend/route';
import { NextRequest } from 'next/server';

describe('POST /api/auth/otp-resend', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  function createResendRequest(body: Record<string, unknown>): NextRequest {
    return new NextRequest('http://localhost/api/auth/otp-resend', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  it('proxies request to backend and returns success response', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ message: 'OTP resent successfully' }),
    });

    const request = createResendRequest({
      otpSessionId: 'otp-session-123',
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.message).toBeDefined();
  });

  it('passes through backend error status', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 429,
      text: async () => JSON.stringify({ message: 'Too many requests' }),
    });

    const request = createResendRequest({
      otpSessionId: 'otp-session-123',
    });

    const response = await POST(request);

    expect(response.status).toBe(429);
  });

  it('returns 503 on network error', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    const request = createResendRequest({
      otpSessionId: 'otp-session-123',
    });

    const response = await POST(request);

    expect(response.status).toBe(503);
  });

  it('sends request to backend OTP resend endpoint', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ message: 'OK' }),
    });

    const request = createResendRequest({
      otpSessionId: 'otp-session-123',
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
