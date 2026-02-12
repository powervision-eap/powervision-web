/**
 * @jest-environment node
 */
import { POST } from '@/app/api/auth/password/forgot/route';
import { NextRequest } from 'next/server';

describe('POST /api/auth/password-forgot', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  function createForgotRequest(body: Record<string, unknown>): NextRequest {
    return new NextRequest('http://localhost/api/auth/password-forgot', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  it('always returns 200 with generic message to prevent email enumeration', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => Promise.resolve({ message: 'Email sent' }),
    });

    const request = createForgotRequest({ email: 'user@test.com' });

    const response = await POST(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect(data.message).toBeDefined();
  });

  it('returns 200 even when email does not exist in backend', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => Promise.resolve({ message: 'User not found' }),
    });

    const request = createForgotRequest({ email: 'nonexistent@test.com' });

    const response = await POST(request);

    expect(response.status).toBe(200);
  });

  it('returns 200 even when backend is down (fire-and-forget)', async () => {
    // Mock fetch to return a rejected promise
    const mockRejectedPromise = Promise.reject(new Error('Backend unavailable'));
    // Suppress unhandled rejection warning since it's fire-and-forget
    mockRejectedPromise.catch(() => {});
    (global.fetch as jest.Mock).mockReturnValueOnce(mockRejectedPromise);

    const request = createForgotRequest({ email: 'user@test.com' });

    const response = await POST(request);

    expect(response.status).toBe(200);
  });

  it('sends request to backend forgot-password endpoint', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => Promise.resolve({}),
    });

    const request = createForgotRequest({ email: 'user@test.com' });

    await POST(request);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/'),
      expect.objectContaining({
        method: 'POST',
      }),
    );
  });

  it('returns 200 when request.json() fails (malformed body)', async () => {
    const request = new NextRequest('http://localhost/api/auth/password-forgot', {
      method: 'POST',
      body: 'invalid json {',
    });

    const response = await POST(request);

    expect(response.status).toBe(200);
    const data = (await response.json()) as Record<string, unknown>;
    expect(typeof data.message).toBe('string');
  });
});
