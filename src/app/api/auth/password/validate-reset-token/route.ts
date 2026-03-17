import { NextRequest, NextResponse } from 'next/server';
import { logBffError } from '@/lib/bff-error';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

interface ApiResponse {
  valid?: boolean;
}

/**
 * POST /api/auth/password/validate-reset-token
 * BFF proxy to validate a password reset token without consuming it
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
    const data = JSON.parse(text) as ApiResponse;

    return NextResponse.json(data, { status: response.status });
  } catch (_error) {
    logBffError('Validate reset token proxy error', request, _error);
    return NextResponse.json({ message: 'Token validation service unavailable' }, { status: 503 });
  }
}
