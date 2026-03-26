import { useEffect } from 'react';
import axios from 'axios';
import { authApi } from '@/lib';

/** Interval: 5 minutes — detects session revocation within one polling cycle. */
export const SESSION_HEARTBEAT_MS = 5 * 60 * 1000;

/**
 * Validates session liveness on a fixed interval by calling /api/auth/me directly.
 *
 * Redirects to /login?session=expired ONLY on a confirmed 401 (session revoked).
 * Transient errors (500, network timeout, AKS rolling deploy) are silently ignored
 * to prevent false-positive logouts during server hiccups.
 *
 * Fires every 5 minutes. Does NOT handle token refresh — that is useProactiveRefresh.
 * Uses window.location.href (full reload) so all in-memory Zustand state is cleared,
 * matching the redirect pattern in api.ts.
 */
export function useSessionHeartbeat(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const validateSession = async () => {
      try {
        await authApi.getMe();
      } catch (error: unknown) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          window.location.href = '/login?session=expired';
        }
        // Network errors, 500s: silent — do not redirect to avoid false-positive logouts
      }
    };

    const interval = setInterval(() => void validateSession(), SESSION_HEARTBEAT_MS);
    return () => clearInterval(interval);
  }, []);
}
