import { NextRequest, NextResponse } from 'next/server';
import { logBffError } from '@/lib/bff-error';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

interface BackendSetInitialResponse {
  data?: {
    accessToken?: string;
    refreshToken?: string;
    user?: Record<string, unknown>;
  };
  message?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const response = await fetch(`${BACKEND_URL}/auth/set-initial-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    const data = JSON.parse(text) as BackendSetInitialResponse;

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message || 'Failed to set password' },
        { status: response.status },
      );
    }

    // Unwrap the TransformInterceptor envelope
    const accessToken = data.data?.accessToken;
    const refreshToken = data.data?.refreshToken;
    const user = data.data?.user;

    const res = NextResponse.json({ data: { user } });

    if (accessToken) {
      res.cookies.set('auth-token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 15,
        path: '/',
      });
    }

    if (refreshToken) {
      res.cookies.set('refresh-token', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });
    }

    // Session indicator — maxAge matches refresh-token (7 days).
    res.cookies.set('pv-session', 'active', {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days — matches refresh-token lifetime
      path: '/',
    });

    return res;
  } catch (_error) {
    logBffError('Set initial password error', request, _error);
    return NextResponse.json({ message: 'Service unavailable' }, { status: 503 });
  }
}
