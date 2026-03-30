import { NextRequest, NextResponse } from 'next/server';
import { logBffError } from '@/lib/bff-error';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

/**
 * POST /api/auth/password/validate-reset-token
 * BFF proxy to validate a password reset token without consuming it.
 *
 * The backend's global TransformInterceptor wraps every response in
 * { data: T }, so the raw backend body is { data: { valid: boolean } }.
 * We unwrap that envelope here so the frontend receives a flat
 * { valid: boolean } — matching the authApi type and the page's
 * `res.data.valid` read.  Without this unwrap, `res.data.valid` is
 * always `undefined` → `!undefined === true` → every token looks expired.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const response = await fetch(`${BACKEND_URL}/auth/validate-reset-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    const raw = JSON.parse(text) as { data?: { valid?: boolean }; valid?: boolean };

    // Unwrap the TransformInterceptor envelope ({ data: { valid } } → { valid })
    const payload: { valid: boolean } = {
      valid: raw?.data?.valid ?? raw?.valid ?? false,
    };

    return NextResponse.json(payload, { status: response.status });
  } catch (_error) {
    logBffError('Validate reset token proxy error', request, _error);
    return NextResponse.json({ message: 'Token validation service unavailable' }, { status: 503 });
  }
}
