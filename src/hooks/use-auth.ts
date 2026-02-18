'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { setSession, clearSession, getRoleDefaultPath } from '@/lib/auth';
import { AuthSession } from '@/types';

// API response types for type safety
interface LoginResponse extends AuthSession {
  requiresOtp?: boolean;
  message?: string;
}

interface ApiErrorResponse {
  message?: string;
}

export function useAuth() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { user, isAuthenticated, setUser, logout: storeLogout } = useAuthStore();

  const login = useCallback(
    async (
      email: string,
      password: string,
    ): Promise<{ success: boolean; requiresOtp?: boolean; error?: string }> => {
      setIsLoading(true);

      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        const data = (await response.json()) as LoginResponse;

        if (!response.ok) {
          return { success: false, error: data.message || 'Login failed' };
        }

        if (data.requiresOtp) {
          return { success: true, requiresOtp: true };
        }

        // Store session and update state
        const session: AuthSession = data;
        setSession(session);
        setUser(session.user);

        // Redirect to role-appropriate page
        const redirectPath = getRoleDefaultPath(session.user.role);
        router.push(redirectPath);

        return { success: true };
      } catch {
        return { success: false, error: 'An unexpected error occurred' };
      } finally {
        setIsLoading(false);
      }
    },
    [router, setUser],
  );

  const verifyOtp = useCallback(
    async (code: string): Promise<{ success: boolean; error?: string }> => {
      setIsLoading(true);

      try {
        const response = await fetch('/api/auth/otp/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code }),
        });

        const data = (await response.json()) as LoginResponse;

        if (!response.ok) {
          return { success: false, error: data.message || 'Invalid code' };
        }

        const session: AuthSession = data;
        setSession(session);
        setUser(session.user);

        const redirectPath = getRoleDefaultPath(session.user.role);
        router.push(redirectPath);

        return { success: true };
      } catch {
        return { success: false, error: 'An unexpected error occurred' };
      } finally {
        setIsLoading(false);
      }
    },
    [router, setUser],
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Continue with logout even if API call fails
    }

    clearSession();
    void storeLogout();
    router.push('/login');
  }, [router, storeLogout]);

  const forgotPassword = useCallback(
    async (email: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const response = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });

        if (!response.ok) {
          const data = (await response.json()) as ApiErrorResponse;
          return { success: false, error: data.message };
        }

        return { success: true };
      } catch {
        return { success: false, error: 'An unexpected error occurred' };
      }
    },
    [],
  );

  const resetPassword = useCallback(
    async (token: string, password: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const response = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, password }),
        });

        if (!response.ok) {
          const data = (await response.json()) as ApiErrorResponse;
          return { success: false, error: data.message };
        }

        return { success: true };
      } catch {
        return { success: false, error: 'An unexpected error occurred' };
      }
    },
    [],
  );

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    verifyOtp,
    logout,
    forgotPassword,
    resetPassword,
  };
}
