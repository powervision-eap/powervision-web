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
          if (res.status === 401) {
            // Refresh token is genuinely invalid — revoked by a concurrent login
            // or truly expired. The BFF already cleared auth cookies on this
            // response. Redirect immediately; no recovery is possible.
            window.location.href = '/login?session=expired';
            return;
          }
          // Non-401 failures (503, network hiccup) are transient — silently
          // ignore and retry next interval rather than forcing a false-positive logout.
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
