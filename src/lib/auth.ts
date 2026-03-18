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
 * @deprecated Always returns false — no role named 'admin' exists.
 * Use `user?.roleEntity?.adminAccess === true` or `useAuthStore().can()` instead.
 */
export function isAdmin(): boolean {
  return hasRole('admin');
}

/**
 * @deprecated Always returns false — no role named 'provider' exists.
 * Use `useAuthStore().can('scheduler_portal', 'read')` instead.
 */
export function isProvider(): boolean {
  return hasRole('provider');
}

// hasPermission() has been removed. Use useAuthStore().can() instead for dynamic RBAC permissions.
// Example: const { can } = useAuthStore(); if (can('scheduler_portal', 'write')) { ... }

/**
 * Get redirect path based on user role after login.
 *
 * Sprint 1: All roles land on /dashboard (role-specific content is rendered
 * there based on the user's role). Future sprints will route roles to their
 * dedicated portals once those routes are enabled.
 */
export function getRoleDefaultPath(role?: string): string {
  const userRole = role ?? getCurrentUser()?.role;

  switch (userRole) {
    // ── Admin roles ──────────────────────────────────────────────────────────
    case 'Super_Admin':
    case 'InformationSystems_Admin':
    case 'SystemsMaintenance_Admin':
      return '/dashboard';

    // ── EAP Counseling ───────────────────────────────────────────────────────
    case 'EAPCounseling_Manager':
    case 'EAPCounseling_Counselor':
      return '/dashboard'; // Sprint 4: /dashboard/cases

    // ── EAP Hotline / Intake ─────────────────────────────────────────────────
    case 'EAPIntakeSupport_Manager':
    case 'EAPIntakeSupport_Staff':
      return '/dashboard'; // Sprint 4: /dashboard/hotline

    // ── Account Management ───────────────────────────────────────────────────
    case 'AccountManagement_Admin':
    case 'AccountManagement_Manager':
    case 'AccountManagement_Staff':
      return '/dashboard'; // Sprint 3: /dashboard/accounts

    // ── Training Services ────────────────────────────────────────────────────
    case 'TrainingServices_Manager':
    case 'TrainingServices_Staff':
      return '/dashboard'; // Sprint 5+

    // ── Accounting ───────────────────────────────────────────────────────────
    case 'Accounting_Manager':
    case 'Accounting_Staff':
      return '/dashboard'; // Sprint 7: /dashboard/reports

    // ── Client / Employee ────────────────────────────────────────────────────
    case 'Regular_User':
    case 'Regular_User_Admin':
      return '/dashboard'; // Sprint 7: /dashboard/reports

    default:
      return '/dashboard';
  }
}
