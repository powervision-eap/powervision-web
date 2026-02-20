import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

interface BackendLoginResponse {
  data?: {
    accessToken: string;
    refreshToken: string;
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      role: string;
      roleId: string;
    };
  };
  requiresOtp?: boolean;
  requiresMfa?: boolean;
  requiresPasswordChange?: boolean;
  tempToken?: string;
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
      return NextResponse.json(
        { message: data.message || 'Authentication failed' },
        { status: response.status },
      );
    }

    // Check if OTP/MFA is required (backend returns requiresMfa, frontend uses requiresOtp)
    if (data.requiresOtp || data.requiresMfa) {
      return NextResponse.json({ requiresOtp: true, tempToken: data.tempToken });
    }

    // Check if first login — password change required before issuing real tokens
    if (data.requiresPasswordChange) {
      return NextResponse.json({
        requiresPasswordChange: true,
        tempToken: data.tempToken,
      });
    }

    // Extract tokens and user from backend's { data: { ... } } wrapper
    const accessToken = data.data?.accessToken;
    const refreshToken = data.data?.refreshToken;
    const user = data.data?.user;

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

    // Set session indicator cookie (readable by middleware)
    res.cookies.set('pv-session', 'active', {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 15,
      path: '/',
    });

    return res;
  } catch (error) {
    console.error('Login proxy error:', error);
    return NextResponse.json({ message: 'Authentication service unavailable' }, { status: 503 });
  }
}
