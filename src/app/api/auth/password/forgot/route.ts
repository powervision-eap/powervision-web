import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

/**
 * POST /api/auth/password/forgot
 * BFF proxy to request password reset email
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    // Fire and forget - we don't want to leak whether email exists
    void fetch(`${BACKEND_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    // Always return success to prevent email enumeration
    // Backend should handle this, but we add extra protection
    return NextResponse.json(
      { message: 'If an account exists, a reset email has been sent' },
      { status: 200 },
    );
  } catch (error) {
    console.error('Forgot password proxy error', {
      path: request.url,
      timestamp: new Date().toISOString(),
    });
    // Still return success to prevent enumeration
    return NextResponse.json(
      { message: 'If an account exists, a reset email has been sent' },
      { status: 200 },
    );
  }
}
