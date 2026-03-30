import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { User } from '@/types';

// Create axios instance — uses relative URLs so all calls go through Next.js BFF proxy
// Auth calls: /api/auth/* (handled by dedicated BFF routes)
// Data calls: /api/v1/* (handled by generic BFF proxy → backend)
export const api = axios.create({
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Force the browser to always go to the network for GET requests and never
    // serve a cached copy.  Without this, a cached /api/auth/me response can
    // survive across saves, making the profile page show a stale name even
    // though the DB and other pages (users list) reflect the new value.
    // Paired with Cache-Control: no-store on responses, this guarantees fresh
    // data in both directions.
    if (config.method?.toUpperCase() === 'GET') {
      config.headers ??= {} as InternalAxiosRequestConfig['headers'];
      config.headers['Cache-Control'] = 'no-cache';
      config.headers['Pragma'] = 'no-cache';
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Refresh lock — prevents concurrent 401 responses from each firing their own
// /auth/refresh request. The backend rotates refresh tokens on every call, so
// the first request wins and all subsequent ones would fail with "Invalid refresh
// token", causing an unwanted logout while the user is actively browsing.
let refreshPromise: Promise<void> | null = null;

// Response interceptor — handle 401 with token refresh
api.interceptors.response.use(
  (response) => {
    // Check if the backend emitted a permissions version header.
    // This happens when the DB permissionsVersion for the user's role is newer
    // than the version in their JWT (i.e., an admin changed RBAC since they logged in).
    // Dynamic import avoids a circular dependency (auth-store imports from api.ts).
    const pvVersion = response.headers?.['x-permissions-version'] as unknown as string | undefined;
    if (pvVersion) {
      const version = parseInt(pvVersion, 10);
      if (!isNaN(version)) {
        void import('@/stores/auth-store').then(({ useAuthStore }) => {
          useAuthStore.getState().checkPermissionsVersion(version);
        });
      }
    }
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Skip refresh for auth endpoints to prevent loops
    const url = originalRequest?.url ?? '';
    const isAuthEndpoint =
      url.includes('/api/auth/login') ||
      url.includes('/api/auth/refresh') ||
      url.includes('/api/auth/logout');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      // Capture the original 401 reason before the refresh attempt — the refresh
      // call overwrites the error context if it also fails. Used to show a specific
      // "signed in from another device" banner instead of a generic session-expired one.
      const originalReason = (error.response.data as ApiError | undefined)?.message ?? '';
      const isConcurrentLogin = originalReason === 'Session revoked by concurrent login';

      try {
        // If a refresh is already in-flight, wait for it instead of firing another.
        // This prevents the race condition where concurrent 401s each rotate the
        // refresh token — only the first succeeds, the rest invalidate the session.
        if (!refreshPromise) {
          refreshPromise = fetch('/api/auth/refresh', {
            method: 'POST',
            credentials: 'include',
          })
            .then(async (res) => {
              if (!res.ok) {
                // Parse the response body so the deactivation message can be
                // surfaced in the catch block below — without this, all refresh
                // failures throw the generic 'Refresh failed' string and the
                // interceptor can't distinguish deactivation from expiry.
                const body = (await res.json().catch(() => ({}))) as { message?: string };
                throw new Error(body.message ?? 'Refresh failed');
              }
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        await refreshPromise;
        return api(originalRequest);
      } catch (refreshError) {
        /* istanbul ignore next -- @preserve SSR guard */
        if (typeof window !== 'undefined') {
          // Call logout to clear all httpOnly cookies server-side,
          // then clear the non-httpOnly pv-session cookie client-side.
          // Without this, middleware sees pv-session=active and bounces
          // the user back to /dashboard, creating an infinite loop.
          try {
            await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
          } catch {
            // ignore — still redirect even if logout call fails
          }
          document.cookie = 'pv-session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
          // Prefer the original-request reason (e.g. session-revocation guard firing
          // while the access token was still valid), then fall back to the refresh
          // error message (e.g. deactivation caught at token-rotation time).
          const refreshMessage = refreshError instanceof Error ? refreshError.message : '';
          const isDeactivated =
            originalReason.includes('deactivated') || refreshMessage.includes('deactivated');
          const sessionParam = isDeactivated
            ? 'deactivated'
            : isConcurrentLogin
              ? 'concurrent'
              : 'expired';
          window.location.href = `/login?session=${sessionParam}`;
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// API Error type
export interface ApiError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}

/**
 * Returns true when the error is an HTTP 403 Forbidden response.
 * Use this to branch on permission errors without coupling to the raw message string.
 */
export function isForbiddenError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 403;
}

/**
 * Returns true when the error is an HTTP 401 Unauthorised response
 * (e.g. expired or missing token).
 */
export function isUnauthorizedError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

/**
 * Extract a human-readable message from any thrown value.
 *
 * 403 responses are mapped to a consistent, user-friendly string instead of
 * the raw "Forbidden resource" the API sends — callers that need to detect
 * the condition programmatically should use `isForbiddenError()` first.
 */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const apiError = error.response?.data as ApiError | undefined;

    if (status === 403) {
      return "You don't have permission to perform this action. Contact your administrator if you believe this is incorrect.";
    }

    if (status === 401) {
      // Prefer the backend's specific message (e.g. CMS access denied for mobile-only
      // roles) over the generic session-expired fallback. The fallback only applies
      // when no meaningful message is provided (e.g. bare JWT expiry).
      return apiError?.message || 'Your session has expired. Please sign in again.';
    }

    /* istanbul ignore next -- @preserve fallback chain: one of these always has a value */
    return apiError?.message || error.message || 'An unexpected error occurred';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
}

// Auth API endpoints (through BFF auth routes)
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{
      data?: { user: User };
      requiresOtp?: boolean;
      requiresPasswordChange?: boolean;
      tempToken?: string;
    }>('/api/auth/login', {
      email,
      password,
    }),

  verifyOtp: (tempToken: string, code: string) =>
    api.post<{ data: { user: User } | { requiresPasswordChange: true; tempToken: string } }>(
      '/api/auth/otp/verify',
      { tempToken, code },
    ),

  resendOtp: (email: string) => api.post<{ message: string }>('/api/auth/otp/resend', { email }),

  forgotPassword: (email: string) =>
    api.post<{ message: string }>('/api/auth/password/forgot', { email }),

  resetPassword: (token: string, password: string) =>
    api.post<{ message: string }>('/api/auth/password/reset', { token, newPassword: password }),

  validateResetToken: (token: string) =>
    api.post<{ valid: boolean }>('/api/auth/password/validate-reset-token', { token }),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post<{ message: string }>('/api/auth/password/change', { currentPassword, newPassword }),

  setInitialPassword: (tempToken: string, newPassword: string) =>
    api.post<{ data: { user: User } }>('/api/auth/password/set-initial', {
      tempToken,
      newPassword,
    }),

  logout: () => api.post<{ message: string }>('/api/auth/logout'),

  getMe: () => api.get<{ data: User }>('/api/auth/me'),

  refreshToken: () => api.post<{ message: string }>('/api/auth/refresh'),
};

// User type — canonical definition lives in @/types (single source of truth).
// Re-exported here so all existing imports from '@/lib/api' continue to work.
export type { User };

// Pagination types
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
    /** System-wide aggregate counts — only present on the users list endpoint */
    activeCount?: number;
    counselorsCount?: number;
    adminsCount?: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  topLevelOnly?: boolean;
  excludeId?: string;
}

/** Extended params for the users list endpoint — adds server-side status/role filters */
export interface UsersListParams extends PaginationParams {
  status?: 'active' | 'inactive' | 'locked';
  role?: string;
  isProvider?: boolean;
  isHrPoc?: boolean;
  unlinked?: boolean;
}

/** Extended params for the providers list endpoint */
export interface ProvidersListParams extends PaginationParams {
  specialization?: string;
  /** Filter by language reference-data value key (e.g. `fil`, `en`, `ceb`) */
  language?: string;
}

// Default export — also available as named `api`
export default api;
