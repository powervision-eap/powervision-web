/**
 * @jest-environment node
 */
/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { POST } from '@/app/api/auth/password/change/route';
import { NextRequest } from 'next/server';

describe('POST /api/auth/password-change', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  function createChangeRequest(
    body: Record<string, unknown>,
    cookies?: Record<string, string>,
  ): NextRequest {
    const req = new NextRequest('http://localhost/api/auth/password-change', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    if (cookies) {
      Object.entries(cookies).forEach(([key, value]) => {
        req.cookies.set(key, value);
      });
    }
    return req;
  }

  it('returns 401 when auth-token cookie is missing', async () => {
    const request = createChangeRequest({
      currentPassword: 'oldPass123',
      newPassword: 'newPass456!',
    });

    const response = await POST(request);

    expect(response.status).toBe(401);
  });

  it('returns success when password change is valid', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ message: 'Password changed successfully' }),
    });

    const request = createChangeRequest(
      {
        currentPassword: 'oldPass123',
        newPassword: 'newPass456!',
      },
      { 'auth-token': 'valid-token' },
    );

    const response = await POST(request);

    expect(response.status).toBe(200);
  });

  it('sends Bearer token in Authorization header', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ message: 'OK' }),
    });

    const request = createChangeRequest(
      {
        currentPassword: 'oldPass123',
        newPassword: 'newPass456!',
      },
      { 'auth-token': 'my-auth-token' },
    );

    await POST(request);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer my-auth-token',
        }),
      }),
    );
  });

  it('passes through backend error for wrong current password', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      text: async () => JSON.stringify({ message: 'Current password is incorrect' }),
    });

    const request = createChangeRequest(
      {
        currentPassword: 'wrongPass',
        newPassword: 'newPass456!',
      },
      { 'auth-token': 'valid-token' },
    );

    const response = await POST(request);

    expect(response.status).toBe(400);
  });

  it('returns 503 on network error', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    const request = createChangeRequest(
      {
        currentPassword: 'oldPass123',
        newPassword: 'newPass456!',
      },
      { 'auth-token': 'valid-token' },
    );

    const response = await POST(request);

    expect(response.status).toBe(503);
  });
});
