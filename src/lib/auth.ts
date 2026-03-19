import { User, AuthSession } from '@/types';

const TOKEN_KEY = 'pv_session';
const REFRESH_KEY = 'pv_refresh';

/**
 * DEVELOPMENT ONLY - Token Storage
 *
 * In production:
 * - Tokens are stored in httpOnly cookies by the backend
 * - Frontend never has direct access to tokens
 * - API calls use credentials: 'include' to send cookies
 * - Session validation happens server-side via middleware
 *
 * These utilities exist for local development without backend.
 */

/**
 * Check if user is authenticated
 * Production: Check via API call or cookie existence
 * Development: Check sessionStorage
 */
export function isAuthenticated(): boolean {
  /* istanbul ignore next -- @preserve SSR guard */
  if (typeof window === 'undefined') return false;

  const session = getSession();
  if (!session) return false;

  // Check if token is expired
  const expiresAt = new Date(session.expiresAt);
  return expiresAt > new Date();
}

/**
 * Get current session from storage
 */
export function getSession(): AuthSession | null {
  /* istanbul ignore next -- @preserve SSR guard */
  if (typeof window === 'undefined') return null;

  try {
    const sessionStr = sessionStorage.getItem(TOKEN_KEY);
    if (!sessionStr) return null;
    return JSON.parse(sessionStr) as AuthSession;
  } catch {
    return null;
  }
}

/**
 * Get current user from session
 */
export function getCurrentUser(): User | null {
  const session = getSession();
  return session?.user ?? null;
}

/**
 * Get access token for API calls
 */
export function getAccessToken(): string | null {
  const session = getSession();
  return session?.accessToken ?? null;
}

/**
 * Store session after login
 * Note: In production, use httpOnly cookies instead
 */
export function setSession(session: AuthSession): void {
  /* istanbul ignore next -- @preserve SSR guard */
  if (typeof window === 'undefined') return;

  sessionStorage.setItem(TOKEN_KEY, JSON.stringify(session));

  // Store refresh token separately (in production, use httpOnly cookie)
  if (session.refreshToken) {
    sessionStorage.setItem(REFRESH_KEY, session.refreshToken);
  }
}

/**
 * Clear session on logout
 */
export function clearSession(): void {
  /* istanbul ignore next -- @preserve SSR guard */
  if (typeof window === 'undefined') return;

  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
}

/**
 * Check if user has specific role
 */
export function hasRole(requiredRole: string | string[]): boolean {
  const user = getCurrentUser();
  if (!user) return false;

  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
  return roles.includes(user.role);
}

/**
 * @deprecated Returns `true` only if the user's session contains the literal string
 * role `'admin'` — which no real PowerVision role uses. In practice this always returns
 * `false` for every production user. Use `user?.roleEntity?.adminAccess === true` or
 * `useAuthStore().can()` instead.
 */
export function isAdmin(): boolean {
  return hasRole('admin');
}

/**
 * @deprecated Returns `true` only if the user's session contains the literal string
 * role `'provider'` — which no real PowerVision role uses. In practice this always returns
 * `false` for every production user. Use `useAuthStore().can('scheduler_portal', 'read')`
 * instead.
 */
export function isProvider(): boolean {
  return hasRole('provider');
}

// hasPermission() has been removed. Use useAuthStore().can() instead for dynamic RBAC permissions.
// Example: const { can } = useAuthStore(); if (can('scheduler_portal', 'write')) { ... }

/**
 * Get redirect path based on user role after login.
 *
 * All CMS roles land on /dashboard. Future sprints may route mobile-only roles
 * to a dedicated portal; until then, /dashboard is the universal landing page.
 * The role parameter is accepted for backward compatibility but is not used —
 * callers may safely omit it.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function getRoleDefaultPath(_role?: string): string {
  return '/dashboard';
}
