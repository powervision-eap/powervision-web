import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

interface ApiResponse {
  message?: string;
}

/**
 * POST /api/auth/password/change
 * BFF proxy to change password (authenticated)
 */
export async function POST(request: NextRequest) {
  try {
    const authToken = request.cookies.get('auth-token')?.value;

    if (!authToken) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }

    const body = (await request.json()) as Record<string, unknown>;

    const response = await fetch(`${BACKEND_URL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    const data = JSON.parse(text) as ApiResponse;

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Password change proxy error', {
      path: request.url,
      timestamp: new Date().toISOString(),
    });
    return NextResponse.json({ message: 'Password change service unavailable' }, { status: 503 });
  }
}
