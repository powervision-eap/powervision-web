import { useEffect } from 'react';

/** Interval: 13 minutes — 2-minute buffer before the 15-minute access token expiry. */
const REFRESH_INTERVAL_MS = 13 * 60 * 1000;

/**
 * Proactively refreshes the access token on a fixed interval so active users
 * never trigger a middleware redirect to /login due to an expired auth-token.
 *
 * Does NOT interfere with session timeout — non-admin users still get logged
 * out after 30 min of inactivity (admin: 15 min), regardless of token freshness.
 * Absolute session limit: 8 hours.
 */
export function useProactiveRefresh(): void {
  useEffect(() => {
    const refreshAccessToken = async () => {
      try {
        const res = await fetch('/api/auth/refresh', {
          method: 'POST',
          credentials: 'include',
        });
        if (!res.ok) {
          // Refresh failed — token may be revoked or expired. Don't force
          // logout here; let the next API call or session timeout handle it.
          console.warn('[proactive-refresh] Token refresh failed:', res.status);
        }
      } catch {
        // Network error — silently ignore, will retry next interval
      }
    };

    const interval = setInterval(() => void refreshAccessToken(), REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);
}
