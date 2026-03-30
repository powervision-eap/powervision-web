import { NextRequest, NextResponse } from 'next/server';
import { logBffError } from '@/lib/bff-error';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

interface RefreshResponse {
  accessToken?: string;
  refreshToken?: string;
  message?: string;
}

/**
 * POST /api/auth/refresh
 * BFF proxy to refresh access token using refresh token
 */
export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get('refresh-token')?.value;

    if (!refreshToken) {
      return NextResponse.json({ message: 'No refresh token' }, { status: 401 });
    }

    const response = await fetch(`${BACKEND_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    const text = await response.text();
    const raw = JSON.parse(text) as { data?: RefreshResponse; message?: string };

    if (!response.ok) {
      const res = NextResponse.json(
        { message: raw.message || 'Token refresh failed' },
        { status: response.status },
      );
      res.cookies.set('auth-token', '', { maxAge: 0, path: '/' });
      res.cookies.set('refresh-token', '', { maxAge: 0, path: '/' });
      res.cookies.set('pv-session', '', { maxAge: 0, path: '/' });
      return res;
    }

    // Backend wraps in { data: { accessToken, refreshToken } }
    const data = raw.data || (raw as unknown as RefreshResponse);
    const res = NextResponse.json({ message: 'Token refreshed' });

    if (data.accessToken) {
      res.cookies.set('auth-token', data.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 15, // 15 minutes
        path: '/',
      });
    }

    // Update refresh token if rotated
    if (data.refreshToken) {
      res.cookies.set('refresh-token', data.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      });
    }

    // Extend session indicator — maxAge matches refresh-token (7 days).
    // This is a non-security session indicator for middleware route protection.
    res.cookies.set('pv-session', 'active', {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days — matches refresh-token lifetime
      path: '/',
    });

    return res;
  } catch (_error) {
    logBffError('Token refresh proxy error', request, _error);
    return NextResponse.json({ message: 'Token refresh service unavailable' }, { status: 503 });
  }
}
