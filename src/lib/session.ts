import { AuthSession } from '@/types';
import { getSession, setSession, clearSession } from './auth';

const SESSION_TIMEOUT = 15 * 60 * 1000; // 15 minutes in milliseconds
const ACTIVITY_KEY = 'pv_last_activity';

let activityTimer: NodeJS.Timeout | null = null;

/**
 * Initialize session management
 * Sets up activity tracking and auto-logout
 */
export function initSessionManagement(): void {
  /* istanbul ignore next -- @preserve SSR guard */
  if (typeof window === 'undefined') return;

  // Track user activity
  const activityEvents = ['mousedown', 'keydown', 'touchstart', 'scroll'];

  activityEvents.forEach((event) => {
    window.addEventListener(event, recordActivity, { passive: true });
  });

  // Start inactivity check
  startInactivityTimer();
}

/**
 * Clean up session management listeners
 */
export function cleanupSessionManagement(): void {
  /* istanbul ignore next -- @preserve SSR guard */
  if (typeof window === 'undefined') return;

  const activityEvents = ['mousedown', 'keydown', 'touchstart', 'scroll'];

  activityEvents.forEach((event) => {
    window.removeEventListener(event, recordActivity);
  });

  if (activityTimer) {
    clearInterval(activityTimer);
    activityTimer = null;
  }
}

/**
 * Record user activity timestamp
 */
function recordActivity(): void {
  /* istanbul ignore next -- @preserve SSR guard */
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(ACTIVITY_KEY, Date.now().toString());
}

/**
 * Start timer to check for inactivity
 */
function startInactivityTimer(): void {
  if (activityTimer) {
    clearInterval(activityTimer);
  }

  // Check every minute
  activityTimer = setInterval(checkInactivity, 60 * 1000);
}

/**
 * Check if user has been inactive too long
 */
function checkInactivity(): void {
  /* istanbul ignore next -- @preserve SSR guard */
  if (typeof window === 'undefined') return;

  const lastActivity = sessionStorage.getItem(ACTIVITY_KEY);
  if (!lastActivity) return;

  const lastActivityTime = parseInt(lastActivity, 10);
  const timeSinceActivity = Date.now() - lastActivityTime;

  if (timeSinceActivity >= SESSION_TIMEOUT) {
    handleSessionTimeout();
  }
}

/**
 * Handle session timeout
 */
function handleSessionTimeout(): void {
  clearSession();
  cleanupSessionManagement();

  // Redirect to login with timeout message
  /* istanbul ignore next -- @preserve SSR guard */
  if (typeof window !== 'undefined') {
    window.location.href = '/login?timeout=true';
  }
}

/**
 * Refresh the session token
 */
export async function refreshSession(): Promise<boolean> {
  const session = getSession();
  if (!session?.refreshToken) return false;

  try {
    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken: session.refreshToken }),
    });

    if (!response.ok) {
      throw new Error('Failed to refresh session');
    }

    const newSession = (await response.json()) as AuthSession;
    setSession(newSession);
    return true;
  } catch {
    clearSession();
    return false;
  }
}

/**
 * Get remaining session time in milliseconds
 */
export function getSessionTimeRemaining(): number {
  const session = getSession();
  if (!session) return 0;

  const expiresAt = new Date(session.expiresAt).getTime();
  const remaining = expiresAt - Date.now();

  return Math.max(0, remaining);
}

/**
 * Check if session is about to expire (within 5 minutes)
 */
export function isSessionExpiringSoon(): boolean {
  const remaining = getSessionTimeRemaining();
  const fiveMinutes = 5 * 60 * 1000;

  return remaining > 0 && remaining <= fiveMinutes;
}

/**
 * Extend session by refreshing if expiring soon
 */
export async function extendSessionIfNeeded(): Promise<void> {
  if (isSessionExpiringSoon()) {
    await refreshSession();
  }
}
