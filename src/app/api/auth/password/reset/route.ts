import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

interface ApiResponse {
  message?: string;
}

/**
 * POST /api/auth/password/reset
 * BFF proxy to reset password with token
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const response = await fetch(`${BACKEND_URL}/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    const data = JSON.parse(text) as ApiResponse;

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Password reset proxy error', {
      path: request.url,
      timestamp: new Date().toISOString(),
    });
    return NextResponse.json({ message: 'Password reset service unavailable' }, { status: 503 });
  }
}
