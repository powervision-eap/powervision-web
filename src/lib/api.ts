import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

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
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor — handle 401 with token refresh
api.interceptors.response.use(
  (response) => response,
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

      try {
        // Use native fetch (no interceptor) to avoid recursive retry loops
        const refreshRes = await fetch('/api/auth/refresh', {
          method: 'POST',
          credentials: 'include',
        });
        if (!refreshRes.ok) throw new Error('Refresh failed');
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
          window.location.href = '/login?session=expired';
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

// Helper to extract error message
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiError | undefined;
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
    api.post<{ data: { user: User } }>('/api/auth/otp/verify', { tempToken, code }),

  resendOtp: (email: string) => api.post<{ message: string }>('/api/auth/otp/resend', { email }),

  forgotPassword: (email: string) =>
    api.post<{ message: string }>('/api/auth/password/forgot', { email }),

  resetPassword: (token: string, password: string) =>
    api.post<{ message: string }>('/api/auth/password/reset', { token, newPassword: password }),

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

// User type — role is the PV system security role key (open string for custom roles)
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string; // e.g. 'Super_Admin', 'EAPCounseling_Manager', 'Regular_User'
  roleId?: string;
  accountId?: string;
  avatarUrl?: string;
  isActive?: boolean;
  isFirstLogin?: boolean;
  mfaEnabled?: boolean;
  lastLoginAt?: string;
  lockedUntil?: string;
  createdAt: string;

  // Platform access flags from role entity
  adminAccess?: boolean;
  cmsAccess?: boolean;
  mobileAccess?: boolean;

  // Full role entity data
  roleEntity?: {
    name: string;
    displayName: string;
    adminAccess: boolean;
    cmsAccess: boolean;
    mobileAccess: boolean;
    permissionsVersion: number;
  } | null;
}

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
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
}

/** Extended params for the users list endpoint — adds server-side status/role filters */
export interface UsersListParams extends PaginationParams {
  status?: 'active' | 'inactive' | 'locked';
  role?: string;
}

// Default export — also available as named `api`
export default api;
