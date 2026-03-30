/**
 * @jest-environment node
 */
import { POST } from '@/app/api/auth/password/forgot/route';
import { NextRequest } from 'next/server';

// ── Helpers ───────────────────────────────────────────────────────────────────

function createForgotRequest(body: Record<string, unknown>): NextRequest {
  return new NextRequest('http://localhost/api/auth/password-forgot', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

function mockBackend(status: number, body: Record<string, unknown> = {}) {
  (global.fetch as jest.Mock).mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    json: async () => Promise.resolve(body),
  });
}

describe('POST /api/auth/password/forgot (BFF)', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  // ── Anti-enumeration ────────────────────────────────────────────────────────

  describe('anti-enumeration: always returns 200 with the same body', () => {
    it('returns 200 when backend sends the email (201)', async () => {
      mockBackend(201, { message: 'If the email exists, a reset link has been sent.' });
      const response = await POST(createForgotRequest({ email: 'user@test.com' }));
      expect(response.status).toBe(200);
      const data = (await response.json()) as Record<string, unknown>;
      expect(typeof data.message).toBe('string');
    });

    it('returns 200 when the email does not exist in the backend (404)', async () => {
      mockBackend(404, { message: 'User not found' });
      const response = await POST(createForgotRequest({ email: 'ghost@test.com' }));
      expect(response.status).toBe(200);
    });

    it('returns 200 when the backend returns a 5xx error', async () => {
      mockBackend(500, { message: 'Internal server error' });
      const response = await POST(createForgotRequest({ email: 'user@test.com' }));
      expect(response.status).toBe(200);
    });

    it('returns 200 when the backend is unreachable (network error)', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Backend unavailable'));
      const response = await POST(createForgotRequest({ email: 'user@test.com' }));
      expect(response.status).toBe(200);
    });

    it('returns 200 when the request body is malformed JSON', async () => {
      const request = new NextRequest('http://localhost/api/auth/password-forgot', {
        method: 'POST',
        body: 'invalid json {',
      });
      const response = await POST(request);
      expect(response.status).toBe(200);
      const data = (await response.json()) as Record<string, unknown>;
      expect(typeof data.message).toBe('string');
    });

    it('response body is identical regardless of backend outcome', async () => {
      mockBackend(201, { message: 'Email sent' });
      const successResponse = await POST(createForgotRequest({ email: 'a@test.com' }));
      const successBody = (await successResponse.json()) as Record<string, unknown>;

      mockBackend(404, { message: 'User not found' });
      const notFoundResponse = await POST(createForgotRequest({ email: 'b@test.com' }));
      const notFoundBody = (await notFoundResponse.json()) as Record<string, unknown>;

      expect(successBody.message).toBe(notFoundBody.message);
    });
  });

  // ── Rate limit pass-through ─────────────────────────────────────────────────

  describe('rate limit: passes 429 through so the frontend can surface it', () => {
    it('returns 429 when the backend throttles the request', async () => {
      mockBackend(429, { message: 'ThrottlerException: Too Many Requests' });
      const response = await POST(createForgotRequest({ email: 'user@test.com' }));
      expect(response.status).toBe(429);
    });

    it('returns a user-friendly message on 429 (not the raw backend throttle text)', async () => {
      mockBackend(429, { message: 'ThrottlerException: Too Many Requests' });
      const response = await POST(createForgotRequest({ email: 'user@test.com' }));
      const data = (await response.json()) as Record<string, unknown>;
      expect(data.message).not.toMatch(/ThrottlerException/i);
      expect(typeof data.message).toBe('string');
    });
  });

  // ── Awaiting the backend (TC-3.7 root cause fix) ───────────────────────────
  //
  // Previously this route used `void fetch(...)` (fire-and-forget), returning
  // 200 before the token was saved to the DB.  The frontend would show
  // "Check Your Email" immediately; the user saw no email arrive, clicked
  // "Try Again", re-submitted, and the second request's token-invalidation
  // sweep marked the first token as used — so the first email link arrived
  // with an already-expired token (TC-3.7 root cause).
  //
  // Fix: await the fetch so the frontend only resolves after the token IS in
  // the DB and the email has been dispatched.

  describe('awaits the backend before responding (TC-3.7 fire-and-forget fix)', () => {
    it('does not resolve until the backend fetch resolves', async () => {
      let resolveBackend!: (v: unknown) => void;
      const backendPromise = new Promise((res) => {
        resolveBackend = res;
      });
      (global.fetch as jest.Mock).mockReturnValueOnce(backendPromise);

      let routeSettled = false;
      const routePromise = POST(createForgotRequest({ email: 'user@test.com' })).then((r) => {
        routeSettled = true;
        return r;
      });

      // Backend hasn't responded yet — route must still be pending
      await Promise.resolve(); // flush microtasks
      expect(routeSettled).toBe(false);

      // Resolve the backend
      resolveBackend({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ message: 'sent' }),
      });
      await routePromise;
      expect(routeSettled).toBe(true);
    });

    it('calls the backend forgot-password endpoint with the email body', async () => {
      mockBackend(201, {});
      await POST(createForgotRequest({ email: 'user@test.com' }));
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/auth/forgot-password'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ email: 'user@test.com' }),
        }),
      );
    });

    it('calls fetch exactly once per request (no duplicate backend calls)', async () => {
      mockBackend(201, {});
      await POST(createForgotRequest({ email: 'user@test.com' }));
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });
});
