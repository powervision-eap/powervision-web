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

/** Shape of a role entity within the /api/auth/me response. */
interface MeRoleEntity {
  adminAccess?: boolean;
  /** Future: per-module permission flags returned by BFF (not yet in response). */
  permissions?: Record<string, Record<string, unknown>>;
}

/** Shape of the /api/auth/me response (supports multiple BFF formats). */
interface MeResponse {
  data?: {
    role?: string;
    adminAccess?: boolean;
    roleEntity?: MeRoleEntity | null;
    /** Future: module permission map returned by BFF (not yet included in /api/auth/me) */
    modulePermissions?: Record<string, Record<string, unknown>>;
  };
  user?: {
    role?: string;
    adminAccess?: boolean;
    roleEntity?: MeRoleEntity | null;
    modulePermissions?: Record<string, Record<string, unknown>>;
  };
  role?: string;
  adminAccess?: boolean;
}

/** Result of a fetchMe() call — either a parsed profile or a redirect destination. */
type FetchMeResult = { ok: true; data: MeResponse } | { ok: false; redirectTo: string };

/**
 * Shared BFF profile fetcher — reads the auth-token cookie and calls /api/auth/me.
 *
 * Used by both assertAdminRole() and assertPermission() to avoid duplicating the
 * cookie-read, loopback-fetch, and response-normalisation logic. Any bug fixed here
 * (e.g. loopback URL, timeout, response shape) applies to both callers automatically.
 *
 * Returns { ok: false, redirectTo } instead of calling redirect() directly so that
 * each caller can choose its redirect target and add caller-specific logging first.
 */
async function fetchMe(): Promise<FetchMeResult> {
  const cookieStore = await cookies();
  const authToken = cookieStore.get('auth-token')?.value;

  if (!authToken) {
    return { ok: false, redirectTo: '/login' };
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
      // 5xx       → transient backend error; preserve session, redirect to dashboard.
      if (res.status === 401 || res.status === 403) {
        return { ok: false, redirectTo: '/login' };
      }
      return { ok: false, redirectTo: '/dashboard' };
    }

    const data = (await res.json()) as MeResponse;
    return { ok: true, data };
  } catch (error) {
    // Re-throw NEXT_REDIRECT so Next.js can handle intentional redirect() calls
    // that throw from within the try block (e.g. redirect('/login') on 401/403).
    if (isRedirectError(error)) throw error;

    // BFF unreachable — deny access but keep the user logged in.
    return { ok: false, redirectTo: '/dashboard' };
  }
}

/**
 * Extract the adminAccess flag from a normalised MeResponse.
 *
 * The backend wraps its profile via TransformInterceptor: { data: { ...profile, roleEntity } }.
 * adminAccess can appear at the top-level of the user object (older shape) or nested
 * inside roleEntity (current shape). Checks both with a unified fallback.
 */
function extractAdminAccess(data: MeResponse): boolean {
  const userObj = data.data ?? data.user;
  const adminAccess: boolean | undefined =
    userObj?.adminAccess ?? userObj?.roleEntity?.adminAccess ?? data.adminAccess;
  return adminAccess === true;
}

// ── Public helpers ─────────────────────────────────────────────────────────────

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
  const result = await fetchMe();

  if (!result.ok) {
    redirect(result.redirectTo);
    return; // unreachable in production (redirect throws); guards test fall-through
  }

  if (!extractAdminAccess(result.data)) {
    redirect('/dashboard');
    return; // unreachable in production; guards test fall-through
  }
}

/**
 * Assert that the current user has a specific module permission.
 *
 * Fetches the user profile from the BFF (includes adminAccess and, when the
 * BFF is updated to include it, modulePermissions) and checks access.
 * Admin roles (adminAccess=true) bypass all module checks.
 * For non-admin roles, checks modulePermissions[module][actionKey] when available.
 *
 * Redirects to /dashboard if denied, /login if unauthenticated.
 * Logs a server-side warning on every deny for SOC 2 audit evidence.
 *
 * Usage: `await assertPermission('settings_management', 'navigate')`
 *
 * Note: The /api/auth/me BFF endpoint currently does not return modulePermissions.
 * Until that gap is filled, non-admin users are redirected to /dashboard (fail-closed),
 * which matches the previous middleware adminOnlyRoutes behaviour for these routes.
 *
 * See also: src/middleware.ts — adminOnlyRoutes (routes guarded via middleware JWT check)
 */
export async function assertPermission(module: string, action: string): Promise<void> {
  const result = await fetchMe();

  if (!result.ok) {
    redirect(result.redirectTo);
    return; // unreachable in production; guards test fall-through
  }

  // Admin users bypass all module permission checks
  if (extractAdminAccess(result.data)) return;

  // Check module permissions when the BFF includes them in the response.
  // Currently /api/auth/me does not return modulePermissions — this check is
  // structured for when that is added. Until then non-admins are denied (fail-closed).
  const userObj = result.data.data ?? result.data.user;
  const permissions: Record<string, Record<string, unknown>> = userObj?.modulePermissions ??
  userObj?.roleEntity?.permissions ??
  {};
  const modulePerm = permissions[module];

  if (modulePerm) {
    // Action-based flag check: canNavigate, canRead, canCreate, canUpdate, canDelete
    const actionKey = `can${action.charAt(0).toUpperCase()}${action.slice(1)}`;
    if (modulePerm[actionKey] === true) return;

    // Legacy level fallback only applies for 'navigate'; action-flag check handles all other actions above.
    if (
      action === 'navigate' &&
      modulePerm['accessLevel'] &&
      modulePerm['accessLevel'] !== 'none'
    ) {
      return;
    }
  }

  console.warn('[assertPermission] denied module=%s action=%s', module, action);
  redirect('/dashboard');
}
