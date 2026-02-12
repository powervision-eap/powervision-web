import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

// API Base URL
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// Create axios instance
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Send cookies with requests
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Token is handled via httpOnly cookies on the server
    // For client-side, we can add additional headers if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Handle 401 Unauthorized - Token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Attempt to refresh token
        await api.post('/api/auth/refresh');
        // Retry original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed - redirect to login
        if (typeof window !== 'undefined') {
          window.location.href = '/login?session=expired';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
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
    return apiError?.message || error.message || 'An unexpected error occurred';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
}

// Auth API endpoints
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ requiresOtp: boolean; message: string }>('/api/auth/login', { email, password }),

  verifyOtp: (email: string, otp: string) =>
    api.post<{ user: User; message: string }>('/api/auth/otp/verify', { email, otp }),

  resendOtp: (email: string) =>
    api.post<{ message: string }>('/api/auth/otp/resend', { email }),

  forgotPassword: (email: string) =>
    api.post<{ message: string }>('/api/auth/password/forgot', { email }),

  resetPassword: (token: string, password: string) =>
    api.post<{ message: string }>('/api/auth/password/reset', { token, password }),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post<{ message: string }>('/api/auth/password/change', { currentPassword, newPassword }),

  logout: () =>
    api.post<{ message: string }>('/api/auth/logout'),

  getMe: () =>
    api.get<{ user: User }>('/api/auth/me'),

  refreshToken: () =>
    api.post<{ message: string }>('/api/auth/refresh'),
};

// User type
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'manager' | 'coordinator' | 'provider' | 'hotline' | 'hr_poc';
  accountId?: string;
  avatarUrl?: string;
  lastLoginAt?: string;
  createdAt: string;
}

// Export default instance
export default api;
