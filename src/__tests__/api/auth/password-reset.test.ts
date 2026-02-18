/**
 * @jest-environment node
 */
/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { POST } from '@/app/api/auth/password/reset/route';
import { NextRequest } from 'next/server';

describe('POST /api/auth/password-reset', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  function createResetRequest(body: Record<string, unknown>): NextRequest {
    return new NextRequest('http://localhost/api/auth/password-reset', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  it('returns success on valid password reset', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ message: 'Password reset successfully' }),
    });

    const request = createResetRequest({
      token: 'reset-token-123',
      password: 'newPassword123!',
      confirmPassword: 'newPassword123!',
    });

    const response = await POST(request);

    expect(response.status).toBe(200);
  });

  it('passes through backend error status for invalid token', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      text: async () => JSON.stringify({ message: 'Invalid or expired token' }),
    });

    const request = createResetRequest({
      token: 'expired-token',
      password: 'newPassword123!',
      confirmPassword: 'newPassword123!',
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
  });

  it('returns 503 on network error', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Connection refused'));

    const request = createResetRequest({
      token: 'reset-token',
      password: 'newPassword123!',
      confirmPassword: 'newPassword123!',
    });

    const response = await POST(request);

    expect(response.status).toBe(503);
  });

  it('proxies request body to backend', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ message: 'OK' }),
    });

    const request = createResetRequest({
      token: 'reset-token-123',
      password: 'newPassword123!',
      confirmPassword: 'newPassword123!',
    });

    await POST(request);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
      }),
    );
  });
});
