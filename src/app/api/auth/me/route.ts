import { NextRequest, NextResponse } from 'next/server';
import { logBffError } from '@/lib/bff-error';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

// next.config.mjs headers() does not reliably apply to App Router route
// handlers — set Cache-Control directly on every response so the browser
// never serves a stale /api/auth/me payload after a profile update.
const NO_STORE = { 'Cache-Control': 'no-store, no-cache, must-revalidate' };

interface UserResponse {
  data?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    roleId?: string;
    roleEntity?: {
      name: string;
      displayName: string;
      adminAccess: boolean;
      cmsAccess: boolean;
      mobileAccess: boolean;
      permissionsVersion: number;
    } | null;
    /** Per-module permissions for SSR guards (assertPermission). */
    modulePermissions?: Record<
      string,
      {
        canNavigate: boolean;
        canRead: boolean;
        canCreate: boolean;
        canUpdate: boolean;
        canDelete: boolean;
        accessLevel: string;
      }
    >;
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
        { status: 401, headers: NO_STORE },
      );
    }

    const response = await fetch(`${BACKEND_URL}/auth/profile`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      // Never cache — user profile must always reflect the latest DB state.
      // Without this, Next.js Data Cache serves a stale GET response after a profile update.
      cache: 'no-store',
      // 4 s internal deadline — slightly under the 5 s loopback budget in server-auth.ts.
      // Prevents zombie connections accumulating in the BFF worker when the backend is slow.
      signal: AbortSignal.timeout(4000),
    });

    const text = await response.text();
    const data = JSON.parse(text) as UserResponse;

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message || 'Failed to get user' },
        { status: response.status, headers: NO_STORE },
      );
    }

    // Backend returns { data: { ...profile, roleEntity } } via TransformInterceptor.
    // Pass through as-is; auth-store handles the response shape.
    return NextResponse.json(data, { headers: NO_STORE });
  } catch (_error) {
    logBffError('Get user proxy error', request, _error);
    return NextResponse.json(
      { message: 'User service unavailable' },
      { status: 503, headers: NO_STORE },
    );
  }
}
