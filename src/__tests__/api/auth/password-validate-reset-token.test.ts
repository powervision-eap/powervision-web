/**
 * @jest-environment node
 *
 * Tests for POST /api/auth/password/validate-reset-token (BFF route).
 *
 * Root cause this file guards against (TC-3.7):
 * The backend's global TransformInterceptor wraps every response in
 * { data: T }.  Without explicit unwrapping in the BFF, the frontend
 * receives { data: { valid: boolean } } and reads res.data.valid →
 * undefined → !undefined === true → setTokenInvalid(true) on EVERY
 * page load, making every reset link appear expired.
 */
import { POST } from '@/app/api/auth/password/validate-reset-token/route';
import { NextRequest } from 'next/server';

// ── Helpers ───────────────────────────────────────────────────────────────────

function createRequest(body: Record<string, unknown>): NextRequest {
  return new NextRequest('http://localhost/api/auth/password/validate-reset-token', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

function mockBackend(status: number, body: unknown) {
  (global.fetch as jest.Mock).mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(JSON.stringify(body)),
  });
}

describe('POST /api/auth/password/validate-reset-token (BFF)', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  // ── TransformInterceptor envelope unwrapping (TC-3.7 root cause) ───────────
  //
  // The backend's TransformInterceptor wraps ALL responses in { data: T }.
  // The BFF must unwrap this so the frontend receives a flat { valid: boolean }.
  // Without the unwrap: res.data.valid === undefined → !undefined === true →
  // every token appears expired, even freshly generated ones.

  describe('TransformInterceptor envelope unwrapping', () => {
    it('returns { valid: true } when backend sends { data: { valid: true } }', async () => {
      // Real backend shape — TransformInterceptor wraps the response
      mockBackend(201, { data: { valid: true } });
      const res = await POST(createRequest({ token: 'abc123' }));
      const body = (await res.json()) as Record<string, unknown>;

      expect(body).toEqual({ valid: true });
      expect(body.valid).toBe(true); // not undefined — the envelope was stripped
    });

    it('returns { valid: false } when backend sends { data: { valid: false } }', async () => {
      mockBackend(201, { data: { valid: false } });
      const res = await POST(createRequest({ token: 'used-token' }));
      const body = (await res.json()) as Record<string, unknown>;

      expect(body).toEqual({ valid: false });
      expect(body.valid).toBe(false);
    });

    it('[regression] does NOT return the nested { data: { valid } } shape to the frontend', async () => {
      // If this breaks, every valid reset link would show "Link Expired or Invalid"
      // because res.data.valid (frontend code) would be undefined.
      mockBackend(201, { data: { valid: true } });
      const res = await POST(createRequest({ token: 'abc123' }));
      const body = (await res.json()) as Record<string, unknown>;

      expect(body).not.toHaveProperty('data'); // envelope must be stripped
      expect(body.valid).toBeDefined();
    });

    it('also handles a flat { valid } response (no TransformInterceptor wrapping)', async () => {
      // Defensive — in case the interceptor is ever removed from this endpoint
      mockBackend(201, { valid: true });
      const res = await POST(createRequest({ token: 'abc123' }));
      const body = (await res.json()) as Record<string, unknown>;

      expect(body.valid).toBe(true);
    });

    it('defaults valid to false when backend returns an unexpected shape', async () => {
      mockBackend(201, { data: {} }); // missing valid field
      const res = await POST(createRequest({ token: 'abc123' }));
      const body = (await res.json()) as Record<string, unknown>;

      expect(body.valid).toBe(false); // fail-safe: treat unknown as invalid
    });
  });

  // ── Token forwarding ────────────────────────────────────────────────────────

  describe('token forwarding', () => {
    it('forwards the token to the backend validate-reset-token endpoint', async () => {
      mockBackend(201, { data: { valid: true } });
      await POST(createRequest({ token: 'abc123tokenvalue' }));

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/auth/validate-reset-token'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ token: 'abc123tokenvalue' }),
        }),
      );
    });

    it('preserves the backend HTTP status code in the BFF response', async () => {
      mockBackend(201, { data: { valid: false } });
      const res = await POST(createRequest({ token: 'expired' }));

      expect(res.status).toBe(201);
    });
  });

  // ── Error handling ──────────────────────────────────────────────────────────

  describe('error handling', () => {
    it('returns 503 when the backend is unreachable', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Connection refused'));
      const res = await POST(createRequest({ token: 'abc123' }));

      expect(res.status).toBe(503);
    });

    it('returns 503 when the backend response is not valid JSON', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 201,
        text: () => Promise.resolve('not json'),
      });
      const res = await POST(createRequest({ token: 'abc123' }));

      expect(res.status).toBe(503);
    });
  });
});
