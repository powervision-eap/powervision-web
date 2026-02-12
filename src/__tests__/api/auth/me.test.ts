/**
 * @jest-environment node
 */
import { GET } from '@/app/api/auth/me/route';
import { NextRequest } from 'next/server';

describe('GET /api/auth/me', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  function createMeRequest(cookies?: Record<string, string>): NextRequest {
    const req = new NextRequest('http://localhost/api/auth/me', {
      method: 'GET',
    });
    if (cookies) {
      Object.entries(cookies).forEach(([key, value]) => {
        req.cookies.set(key, value);
      });
    }
    return req;
  }

  it('returns 401 when auth-token cookie is missing', async () => {
    const request = createMeRequest();

    const response = await GET(request);

    expect(response.status).toBe(401);
  });

  it('returns user data when auth-token is present and backend responds', async () => {
    const mockUser = {
      id: '1',
      email: 'test@test.com',
      firstName: 'Test',
      lastName: 'User',
      role: 'admin',
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => Promise.resolve(JSON.stringify(mockUser)),
    });

    const request = createMeRequest({ 'auth-token': 'valid-token' });

    const response = await GET(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect(data.email).toBe('test@test.com');
  });

  it('proxies request with Bearer token in Authorization header', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => Promise.resolve(JSON.stringify({ id: '1' })),
    });

    const request = createMeRequest({ 'auth-token': 'my-token-123' });

    await GET(request);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/profile'),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      expect.objectContaining({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        headers: expect.objectContaining({
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          Authorization: expect.stringContaining('Bearer'),
        }),
      }),
    );
  });

  it('passes through backend error status', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 403,
      text: async () => Promise.resolve(JSON.stringify({ message: 'Forbidden' })),
    });

    const request = createMeRequest({ 'auth-token': 'expired-token' });

    const response = await GET(request);

    expect(response.status).toBe(403);
  });

  it('returns 503 on network error', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Connection refused'));

    const request = createMeRequest({ 'auth-token': 'valid-token' });

    const response = await GET(request);

    expect(response.status).toBe(503);
  });

  it('returns appropriate error message when backend error has no message field', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      text: async () => Promise.resolve(JSON.stringify({})),
    });

    const request = createMeRequest({ 'auth-token': 'valid-token' });

    const response = await GET(request);
    const data = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(500);
    expect(data.message).toBe('Failed to get user');
  });
});
