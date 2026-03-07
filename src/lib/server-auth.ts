/**
 * server-auth.ts — Server-only authentication utilities
 *
 * ⚠️  This module uses `next/headers` and must ONLY be imported by:
 *     - Next.js Server Components
 *     - Route Handlers (app router)
 *     - Server Actions
 *
 * Do NOT import in client components or middleware.
 */

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isRedirectError } from 'next/dist/client/components/redirect-error';

/** Shape of the /api/auth/me response (supports multiple BFF formats). */
interface MeResponse {
  data?: {
    role?: string;
    adminAccess?: boolean;
    roleEntity?: { adminAccess?: boolean } | null;
  };
  user?: {
    role?: string;
    adminAccess?: boolean;
    roleEntity?: { adminAccess?: boolean } | null;
  };
  role?: string;
  adminAccess?: boolean;
}

/**
 * Assert that the currently authenticated user has administrative access (adminAccess flag).
 *
 * - Reads the `auth-token` cookie via `next/headers`
 * - Calls the BFF `/api/auth/me` endpoint via loopback to get the server-authoritative profile
 * - Redirects to `/login` if no token / auth failure
 * - Redirects to `/dashboard` if the user lacks the required adminAccess flag (fail-closed)
 *
 * Usage: `await assertAdminRole()` at the top of an async Server Component or layout.
 */
export async function assertAdminRole(): Promise<void> {
  const cookieStore = await cookies();
  const authToken = cookieStore.get('auth-token')?.value;

  if (!authToken) {
    redirect('/login');
  }

  // Call the BFF via loopback — avoids needing BACKEND_API_URL or jose in layouts.
  // In Next.js standalone mode the server always listens on 0.0.0.0:PORT.
  const port = process.env.PORT || '3000';
  const meUrl = `http://localhost:${port}/api/auth/me`;

  try {
    const res = await fetch(meUrl, {
      headers: {
        // encodeURIComponent guards against any unexpected characters in the token,
        // even though valid JWTs only contain [A-Za-z0-9._-].
        Cookie: `auth-token=${encodeURIComponent(authToken)}`,
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000), // bail after 5 s — prevents indefinite SSR stall
    });

    if (!res.ok) {
      // 401 / 403 → genuine auth failure, force re-login.
      // 5xx       → transient backend error; preserve session, redirect to dashboard
      //             (mirrors the catch-block intent below for network-level failures).
      if (res.status === 401 || res.status === 403) {
        redirect('/login');
        return; // unreachable in production (redirect throws); guards test fall-through with non-throwing mocks
      }
      redirect('/dashboard');
      return; // unreachable in production; guards test fall-through
    }

    const data = (await res.json()) as MeResponse;
    // Support multiple response shapes from the BFF / backend.
    // The backend wraps its profile via TransformInterceptor: { data: { ...profile, roleEntity } }.
    // adminAccess can appear at the top-level of the user object (older shape) or nested
    // inside roleEntity (current shape returned by getProfile). Check both.
    //
    // Use data.data ?? data.user (typed shapes that include roleEntity) for the nested check,
    // then fall back to the flat data.adminAccess for the legacy response shape.
    const userObj = data.data ?? data.user;
    const adminAccess: boolean | undefined =
      userObj?.adminAccess ?? userObj?.roleEntity?.adminAccess ?? data.adminAccess;

    if (!adminAccess) {
      redirect('/dashboard');
      return; // unreachable in production; guards test fall-through
    }
  } catch (error) {
    // Re-throw NEXT_REDIRECT so Next.js can handle intentional redirect() calls
    // that throw from within the try block (e.g. redirect('/login') on 401/403).
    // Without this guard, a redirect() inside the try would be silently swallowed
    // and overridden by redirect('/dashboard') here — sending auth failures to the
    // wrong destination in production.
    if (isRedirectError(error)) throw error;

    // BFF unreachable — deny admin access but keep the user logged in.
    // Redirecting to /dashboard (not /login) preserves the session
    // and avoids a forced re-login for a transient network hiccup.
    redirect('/dashboard');
  }
}
