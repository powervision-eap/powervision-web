import { NextRequest, NextResponse } from 'next/server';
import { logBffError } from '@/lib/bff-error';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

interface BackendOtpSuccess {
  data: {
    accessToken?: string;
    refreshToken?: string;
    user?: Record<string, unknown>;
  };
  message?: string;
}

interface BackendOtpFirstLogin {
  data: {
    requiresPasswordChange: true;
    tempToken: string;
  };
  message?: string;
}

type BackendOtpResponse = BackendOtpSuccess | BackendOtpFirstLogin;

/**
 * POST /api/auth/otp/verify
 * BFF proxy to verify OTP code.
 * Backend returns either:
 *   { data: { accessToken, refreshToken, user } }  — normal login
 *   { data: { requiresPasswordChange: true, tempToken } } — first-login
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const response = await fetch(`${BACKEND_URL}/auth/verify-mfa`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    const data = JSON.parse(text) as BackendOtpResponse;

    if (!response.ok) {
      const errData = data as { message?: string };
      return NextResponse.json(
        { message: errData.message || 'OTP verification failed' },
        { status: response.status },
      );
    }

    // Unwrap the TransformInterceptor envelope
    const payload = data.data;

    // First-login: backend signals password change required — forward as-is
    if ('requiresPasswordChange' in payload && payload.requiresPasswordChange) {
      return NextResponse.json({
        data: {
          requiresPasswordChange: true,
          tempToken: payload.tempToken,
        },
      });
    }

    // Normal login flow
    const successData = data as BackendOtpSuccess;
    const accessToken = successData.data?.accessToken;
    const refreshToken = successData.data?.refreshToken;
    const user = successData.data?.user;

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
    logBffError('OTP verify proxy error', request, _error);
    return NextResponse.json({ message: 'OTP service unavailable' }, { status: 503 });
  }
}
