import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

interface BackendOtpResponse {
  data?: {
    accessToken: string;
    refreshToken: string;
    user: Record<string, unknown>;
  };
  message?: string;
}

/**
 * POST /api/auth/otp/verify
 * BFF proxy to verify OTP code.
 * Backend returns { data: { accessToken, refreshToken, user } }.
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

    const text = await response.text();
    const data = JSON.parse(text) as BackendOtpResponse;

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message || 'OTP verification failed' },
        { status: response.status }
      );
    }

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
