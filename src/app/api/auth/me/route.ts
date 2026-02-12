import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

interface UserResponse {
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  };
  message?: string;
}

/**
 * GET /api/auth/me
 * BFF proxy to get current user info
 */
export async function GET(request: NextRequest) {
  try {
    const authToken = request.cookies.get('auth-token')?.value;

    if (!authToken) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }

    const response = await fetch(`${BACKEND_URL}/auth/profile`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
    });

    const text = await response.text();
    const data = JSON.parse(text) as UserResponse;

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message || 'Failed to get user' },
        { status: response.status }
      );
    }

    // Backend returns { data: user }, pass through as-is
    return NextResponse.json(data);
  } catch (error) {
    console.error('Get user proxy error:', error);
    return NextResponse.json(
      { message: 'User service unavailable' },
      { status: 503 }
    );
  }
}
