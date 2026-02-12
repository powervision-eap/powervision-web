import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:8000';

interface OtpVerifyResponse {
  accessToken?: string;
  refreshToken?: string;
  user?: {
    id: string;
    email: string;
    role: string;
  };
  message?: string;
}

/**
 * POST /api/auth/otp/verify
 * BFF proxy to verify OTP code
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const response = await fetch(`${BACKEND_URL}/auth/otp/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = (await response.json()) as OtpVerifyResponse;

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    const res = NextResponse.json(data);

    // Set auth cookies after successful OTP verification
    if (data.accessToken) {
      res.cookies.set('auth-token', data.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 15,
        path: '/',
      });
    }

    if (data.refreshToken) {
      res.cookies.set('refresh-token', data.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });
    }

    res.cookies.set('pv-session', 'active', {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 15,
      path: '/',
    });

    return res;
  } catch (error) {
    console.error('OTP verify proxy error:', error);
    return NextResponse.json(
      { message: 'OTP service unavailable' },
      { status: 503 }
    );
  }
}
