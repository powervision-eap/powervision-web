import { NextRequest, NextResponse } from 'next/server';
import { logBffError } from '@/lib/bff-error';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

// The backend wraps ALL responses via TransformInterceptor: { data: <payload> }
// For OTP flow:      { data: { requiresMfa: true, tempToken: '...' } }
// For direct login:  { data: { accessToken, refreshToken, user } }
// For first login:   { data: { requiresPasswordChange: true, tempToken: '...' } }
// Error responses are NOT wrapped (returned directly by exception filter)
interface BackendPayload {
  accessToken?: string;
  refreshToken?: string;
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    roleId: string;
  };
  requiresOtp?: boolean;
  requiresMfa?: boolean;
  requiresPasswordChange?: boolean;
  tempToken?: string;
}

interface BackendLoginResponse {
  data?: BackendPayload;
  // Error shape (not wrapped)
  message?: string;
  statusCode?: number;
}

/**
 * POST /api/auth/login
 * BFF proxy to backend authentication.
 * Backend returns { data: { accessToken, refreshToken, user } }.
 * BFF sets tokens as httpOnly cookies and returns { data: { user }, requiresOtp? }.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const response = await fetch(`${BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    // Parse response as text first, then JSON (avoids undici streaming issues)
    const responseText = await response.text();
    const data = JSON.parse(responseText) as BackendLoginResponse;

    if (!response.ok) {
      const message =
        'message' in data
          ? data.message
          : "Sorry, we couldn't sign you in. Please check if you entered a correct email and password, or reset your password.";
      return NextResponse.json({ message }, { status: response.status });
    }

    // Unwrap the TransformInterceptor envelope: backend always returns { data: <payload> }
    const payload = data.data ?? {};

    // Check if OTP/MFA is required
    if (payload.requiresOtp || payload.requiresMfa) {
      const otpRes = NextResponse.json({ requiresOtp: true, tempToken: payload.tempToken });
      // Clear any stale session cookies so the middleware doesn't block the /otp redirect.
      const cookieClear = { maxAge: 0, path: '/' } as const;
      otpRes.cookies.set('auth-token', '', cookieClear);
      otpRes.cookies.set('refresh-token', '', cookieClear);
      otpRes.cookies.set('pv-session', '', cookieClear);
      return otpRes;
    }

    // Check if first login — password change required before issuing real tokens
    if (payload.requiresPasswordChange) {
      return NextResponse.json({
        requiresPasswordChange: true,
        tempToken: payload.tempToken,
      });
    }

    // Extract tokens and user from unwrapped payload
    const accessToken = payload.accessToken;
    const refreshToken = payload.refreshToken;
    const user = payload.user;

    // Build client response — return user data (tokens stay server-side in cookies)
    const res = NextResponse.json({
      data: { user },
      requiresOtp: false,
    });

    // Set tokens as httpOnly cookies
    if (accessToken) {
      res.cookies.set('auth-token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 15, // 15 minutes
        path: '/',
      });
    }

    if (refreshToken) {
      res.cookies.set('refresh-token', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      });
    }

    // Set session indicator cookie (readable by middleware).
    // maxAge matches refresh-token (7 days) — this is a non-security session indicator,
    // not a credential. The actual auth enforcement uses the httpOnly auth-token.
    // Previously set to 15 minutes (matching access token), which caused false logouts
    // when users navigated after the access token expired but before a 401-triggered
    // refresh could renew it.
    res.cookies.set('pv-session', 'active', {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days — matches refresh-token lifetime
      path: '/',
    });

    return res;
  } catch (_error) {
    logBffError('Login proxy error', request, _error);
    return NextResponse.json({ message: 'Authentication service unavailable' }, { status: 503 });
  }
}
