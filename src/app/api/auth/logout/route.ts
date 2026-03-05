import { NextRequest, NextResponse } from 'next/server';
import { logBffError } from '@/lib/bff-error';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

/**
 * POST /api/auth/logout
 * BFF proxy to backend logout + clear cookies
 */
export async function POST(request: NextRequest) {
  try {
    const authToken = request.cookies.get('auth-token')?.value;

    // Notify backend of logout (if token exists)
    if (authToken) {
      await fetch(`${BACKEND_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
      }).catch(() => {
        // Ignore backend errors - still clear local cookies
      });
    }

    // Clear all auth cookies
    const res = NextResponse.json({ message: 'Logged out successfully' });

    res.cookies.set('auth-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });

    res.cookies.set('refresh-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });

    res.cookies.set('pv-session', '', {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });

    return res;
  } catch (_error) {
    logBffError('Logout proxy error', request, _error);
    // Still return success - user should be logged out locally
    return NextResponse.json({ message: 'Logged out' });
  }
}
