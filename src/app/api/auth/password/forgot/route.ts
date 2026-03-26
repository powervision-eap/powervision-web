import { NextRequest, NextResponse } from 'next/server';
import { logBffError } from '@/lib/bff-error';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

// Constant response body — identical for every outcome to prevent email enumeration.
const ENUMERATION_SAFE_RESPONSE = { message: 'If an account exists, a reset email has been sent' };

/**
 * POST /api/auth/password/forgot
 * BFF proxy to request password reset email.
 *
 * IMPORTANT: must await the backend — do NOT fire and forget.
 * A void/fire-and-forget returns 200 before the token is saved to the DB.
 * The frontend then shows "Check Your Email" immediately, the user sees no
 * email arrive, clicks "Try Again", re-submits, and the second request's
 * token-invalidation sweep marks the first token as used — so the first
 * email link arrives with an already-expired token (TC-3.7 root cause).
 *
 * Anti-enumeration is preserved because we always return the same 200 body
 * regardless of whether the backend found the email — the backend already
 * normalises its own response to the same message for both cases.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const response = await fetch(`${BACKEND_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    // Pass rate-limit rejections through so the frontend can surface them.
    // All other backend responses (200, 201, 4xx, 5xx) collapse to the same
    // enumeration-safe 200 — the user must never know if the email exists.
    if (response.status === 429) {
      return NextResponse.json(
        { message: 'Too many requests. Please wait before trying again.' },
        { status: 429 },
      );
    }

    return NextResponse.json(ENUMERATION_SAFE_RESPONSE, { status: 200 });
  } catch (_error) {
    logBffError('Forgot password proxy error', request, _error);
    return NextResponse.json(ENUMERATION_SAFE_RESPONSE, { status: 200 });
  }
}
