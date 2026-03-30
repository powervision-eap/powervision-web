'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/cn';
import { Button, NavLink, ToastContainer, SimpleTooltip } from '@/components/ui';
import { useAuthStore } from '@/stores';
import { isRouteEnabled, getSprintLabel } from '@/lib/sprint-config';
import { getRequiredModules } from '@/lib/route-module-map';
import { WEB_VERSION, API_VERSION } from '@/generated/versions';
import { useProactiveRefresh } from '@/hooks/use-proactive-refresh';

interface NavItem {
  name: string;
  href: string;
  icon: React.ReactNode;
  sprint: number;
  /** If set, item is only shown to users whose role includes adminAccess=true */
  adminOnly?: boolean;
  /** If set, item is only shown to internal EAP staff (role name does NOT start with
   *  "Regular_User"). Hides items from Client HR, People Leader, Employee, and Dependents
   *  regardless of their cmsAccess flag. */
  staffOnly?: boolean;
  /** PV module key — when set, item is shown if user can(module, 'navigate').
   *  Admin users bypass this check and always see the item. */
  module?: string;
}

const navigation: NavItem[] = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    sprint: 1,
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
        />
      </svg>
    ),
  },
  {
    name: 'Users',
    href: '/dashboard/users',
    sprint: 1,
    module: 'user_role_security',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
        />
      </svg>
    ),
  },
  {
    name: 'Hotline',
    href: '/dashboard/hotline',
    sprint: 4,
    module: 'hotline_portal',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
        />
      </svg>
    ),
  },
  {
    name: 'Cases',
    href: '/dashboard/cases',
    sprint: 4,
    module: 'session_log',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
    ),
  },
  {
    name: 'Critical Cases',
    href: '/dashboard/critical-cases',
    sprint: 6,
    module: 'critical_case',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
        />
      </svg>
    ),
  },
  {
    name: 'Providers',
    href: '/dashboard/providers',
    sprint: 2,
    module: 'provider_portal',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
        />
      </svg>
    ),
  },
  {
    name: 'Accounts',
    href: '/dashboard/accounts',
    sprint: 2,
    module: 'account_management',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    name: 'Service Types',
    href: '/dashboard/settings/service-codes',
    sprint: 2,
    module: 'settings_management',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
        />
      </svg>
    ),
  },
  {
    name: 'Presenting Problems',
    href: '/dashboard/settings/problem-categories',
    sprint: 2,
    module: 'settings_management',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 6h16M4 10h16M4 14h16M4 18h16"
        />
      </svg>
    ),
  },
  {
    name: 'Source/Trigger of Problems',
    href: '/dashboard/settings/source-triggers',
    sprint: 2,
    module: 'settings_management',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
    ),
  },
  {
    name: 'Reference Data',
    href: '/dashboard/settings/reference-data',
    sprint: 2,
    module: 'settings_management',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 10h18M3 14h18M10 3v18M14 3v18M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z"
        />
      </svg>
    ),
  },
  {
    name: 'Reports',
    href: '/dashboard/reports',
    sprint: 2,
    module: 'regular_reports',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    ),
  },
  {
    name: 'User Summary',
    href: '/dashboard/reports/user-summary',
    sprint: 2,
    module: 'regular_reports',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
    ),
  },
  {
    name: 'Service Orders',
    href: '/dashboard/service-orders',
    sprint: 3,
    module: 'org_services_portal',
    staffOnly: true,
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
        />
      </svg>
    ),
  },
  {
    name: 'Calendar',
    href: '/dashboard/calendar',
    sprint: 2,
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    name: 'Scheduling',
    href: '/dashboard/scheduling',
    sprint: 5,
    module: 'scheduler_portal',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
  },
];

const bottomNavigation: NavItem[] = [
  {
    name: 'Tasks',
    href: '/dashboard/tasks',
    sprint: 3,
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
        />
      </svg>
    ),
  },
  {
    name: 'Settings',
    href: '/dashboard/settings',
    sprint: 1,
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
  },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [countdown, setCountdown] = useState(300);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const {
    user,
    logout,
    fetchUser,
    updateLastActivity,
    checkSessionTimeout,
    extendSession,
    showSessionWarning,
    lastActivity,
    sessionTimeoutMinutes,
    can,
  } = useAuthStore();
  const isAdminUser = user?.roleEntity?.adminAccess === true;
  // Client-side roles (Regular_User, Regular_User_Admin) follow the "Regular_User*" naming
  // convention regardless of cmsAccess. Internal EAP staff roles never start with "Regular_User".
  const isClientRole = user?.roleEntity?.name?.startsWith('Regular_User') ?? false;
  const isInternalStaff = !isClientRole;
  // Account-scoped users (POC/employee) can only see their own company
  const userAccountId = user?.accountId ?? null;

  useEffect(() => {
    if (!user) {
      void fetchUser();
    }
  }, [user, fetchUser]);

  // Redirect to set-password page if user has not yet set their password
  useEffect(() => {
    if (user?.isFirstLogin) {
      router.replace('/set-password');
    }
  }, [user, router]);

  // Client-side module permission gate.
  //
  // Redirects to /dashboard when the current route requires a module permission
  // that the user doesn't have. Admin users (adminAccess === true) bypass this
  // check entirely. Routes not listed in ROUTE_MODULE_MAP are unaffected.
  //
  // This is intentionally client-side (not Edge middleware) because the JWT
  // payload does not embed per-module flags. See route-module-map.ts for the
  // full architecture rationale.
  useEffect(() => {
    if (!user) return; // Wait until user is loaded
    if (user.roleEntity?.adminAccess === true) return; // Admins bypass module gate

    // POC/employee users can always access their own account pages.
    // The backend scopes data via @AllowOwnAccount — the client-side gate
    // must not redirect them away from /dashboard/accounts/<their-account-id>.
    if (userAccountId && pathname.startsWith(`/dashboard/accounts/${userAccountId}`)) return;

    const requiredModules = getRequiredModules(pathname);
    if (requiredModules.length === 0) return; // Route is not module-gated

    // Allow if user has canNavigate on ANY of the required modules
    const hasAccess = requiredModules.some((mod) => can(mod, 'navigate'));
    if (!hasAccess) {
      router.replace('/dashboard');
    }
  }, [user, pathname, can, router, userAccountId]);

  // Track user activity to reset inactivity timer
  const handleActivity = useCallback(() => {
    updateLastActivity();
  }, [updateLastActivity]);

  useEffect(() => {
    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'] as const;
    events.forEach((e) => window.addEventListener(e, handleActivity, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, handleActivity));
  }, [handleActivity]);

  // Proactive token refresh — every 13 minutes (2-min buffer before the
  // 15-minute access token expiry). This ensures active users always have
  // a valid auth-token and never trigger a middleware redirect to /login.
  // Note: This does NOT interfere with session timeout — non-admin users
  // still get logged out after 30 min of inactivity (admin: 15 min),
  // regardless of token freshness. Absolute limit: 8 hours.
  useProactiveRefresh();

  // Check session timeout every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const timedOut = checkSessionTimeout();
      if (timedOut) {
        router.replace('/login?session=expired');
      }
    }, 30_000);
    return () => clearInterval(interval);
  }, [checkSessionTimeout, router]);

  // Countdown timer when warning is visible
  useEffect(() => {
    if (!showSessionWarning) return;

    const updateCountdown = () => {
      const timeoutMs = sessionTimeoutMinutes * 60 * 1000;
      const remaining = Math.max(0, Math.ceil((timeoutMs - (Date.now() - lastActivity)) / 1000));
      setCountdown(remaining);
      if (remaining === 0) {
        void logout().then(() => router.replace('/login?session=expired'));
      }
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [showSessionWarning, sessionTimeoutMinutes, lastActivity, logout, router]);

  // Dismiss session warning dialog on Escape key (extends session)
  useEffect(() => {
    if (!showSessionWarning) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') extendSession();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showSessionWarning, extendSession]);

  // Dismiss logout confirmation dialog on Escape key
  useEffect(() => {
    if (!showLogoutConfirm) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowLogoutConfirm(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showLogoutConfirm]);

  // Close sidebar when navigating on mobile
  const handleNavClick = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handleLogout = async () => {
    handleNavClick();
    await logout();
    router.push('/login?loggedout=true');
  };

  const initials = user
    ? `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase()
    : '--';
  const displayName = user ? `${user.firstName} ${user.lastName}` : 'Loading...';
  const displayRole = user?.roleEntity?.displayName ?? '—';

  const countdownMinutes = Math.floor(countdown / 60);
  const countdownSeconds = countdown % 60;
  const countdownDisplay =
    countdownMinutes > 0
      ? `${countdownMinutes}:${String(countdownSeconds).padStart(2, '0')}`
      : `${countdownSeconds}s`;
  // Human-readable version for screen readers – avoids "one colon thirty" vocalisation
  const countdownDisplaySR =
    countdownMinutes > 0 && countdownSeconds > 0
      ? `${countdownMinutes} minute${countdownMinutes !== 1 ? 's' : ''} ${countdownSeconds} second${countdownSeconds !== 1 ? 's' : ''}`
      : countdownMinutes > 0
        ? `${countdownMinutes} minute${countdownMinutes !== 1 ? 's' : ''}`
        : `${countdownSeconds} second${countdownSeconds !== 1 ? 's' : ''}`;

  // Check if header quick actions are enabled
  const searchEnabled = isRouteEnabled('/dashboard/search');
  const notificationsEnabled = isRouteEnabled('/dashboard/notifications');

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 via-ivory to-secondary-100">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-secondary-900/60 backdrop-blur-sm transition-opacity lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Session timeout warning dialog */}
      {showSessionWarning && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-secondary-950/60 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="session-warning-dialog-title"
            aria-describedby="session-warning-dialog-desc"
            className="mx-4 w-full max-w-sm rounded-2xl border-2 border-amber-200 bg-ivory p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-amber-100">
                <svg
                  className="h-5 w-5 text-amber-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <h3 id="session-warning-dialog-title" className="font-semibold text-secondary-900">
                  Session expiring soon
                </h3>
                <p className="text-sm text-amber-600">
                  <span aria-hidden="true">{countdownDisplay}</span>
                  <span className="sr-only">{countdownDisplaySR}</span> remaining
                </p>
              </div>
            </div>
            <p id="session-warning-dialog-desc" className="mb-6 text-sm text-secondary-600">
              Your session will expire soon due to inactivity. Time remaining:{' '}
              <span aria-hidden="true">{countdownDisplay}</span>
              <span className="sr-only">{countdownDisplaySR}</span>. Please click below to continue
              your session.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => void handleLogout()}
              >
                Log Out
              </Button>
              <Button size="sm" className="flex-1" onClick={() => extendSession()}>
                Stay Logged In
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Logout confirmation dialog (Req 5.1) */}
      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-secondary-950/60 backdrop-blur-sm"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            aria-describedby="logout-dialog-desc"
            className="mx-4 w-full max-w-sm rounded-2xl border-2 border-secondary-200 bg-ivory p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-secondary-100">
                <svg
                  className="h-5 w-5 text-secondary-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
              </div>
              <div>
                <h3 id="logout-dialog-title" className="font-semibold text-secondary-900">
                  Sign out
                </h3>
                <p id="logout-dialog-desc" className="text-sm text-secondary-500">
                  Are you sure you want to log out?
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setShowLogoutConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="flex-1"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  void handleLogout();
                }}
              >
                Log Out
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 transform border-r-2 border-secondary-100 bg-ivory/95 shadow-xl backdrop-blur-xl transition-transform duration-300 ease-in-out sm:w-64 lg:translate-x-0 lg:shadow-none',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo with close button on mobile */}
          <div className="flex h-16 items-center justify-between border-b-2 border-secondary-100 px-4">
            <Link href="/dashboard" onClick={handleNavClick}>
              <Image
                src="/images/logo.png"
                alt="PowerVision EAP"
                width={160}
                height={45}
                className="h-9 w-auto sm:h-10"
                priority
              />
            </Link>
            {/* Close button - mobile only */}
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="-mr-2 lg:hidden"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {navigation
              .filter((item) => {
                // Account-scoped users (POC/employee): only Dashboard + Accounts (My Account)
                if (userAccountId) {
                  return item.name === 'Dashboard' || item.name === 'Accounts';
                }
                // Staff-only gate (client-role users cannot see staff items)
                if (item.staffOnly && !isInternalStaff) return false;
                // Admin users always see every nav item
                if (isAdminUser) return true;
                // Module-gated: show if user has navigate permission.
                // NOTE: `module` is the sole access gate for module-keyed nav items.
                // Accounts, Reports, and User Summary no longer carry `adminOnly: true`
                // — module permission check is authoritative for those items.
                //
                // Special case: the Accounts nav item also covers the "EAP Contracts"
                // dashboard card (both route to /dashboard/accounts until Sprint 3 adds
                // a dedicated /dashboard/contracts route). A user who has only
                // `eap_contract` navigate permission — but not `account_management` —
                // must still see the Accounts sidebar entry so they can navigate back
                // after leaving the dashboard.
                if (item.module === 'account_management') {
                  return can('account_management', 'navigate') || can('eap_contract', 'navigate');
                }
                if (item.module) return can(item.module, 'navigate');
                // adminOnly without module: legacy fallback guard — no nav items
                // currently reach this path (all restricted items use module keys).
                if (item.adminOnly) return false;
                // Default: visible
                return true;
              })
              .map((item) => {
                const enabled = isRouteEnabled(item.href);
                // Account-scoped users: "Accounts" → "My Account" pointing to their account
                const resolvedHref =
                  item.name === 'Accounts' && userAccountId
                    ? `/dashboard/accounts/${userAccountId}`
                    : item.href;
                const resolvedName =
                  item.name === 'Accounts' && userAccountId ? 'My Account' : item.name;
                return (
                  <NavLink
                    key={item.name}
                    href={resolvedHref}
                    onClick={handleNavClick}
                    icon={item.icon}
                    disabled={!enabled}
                    sprintLabel={!enabled ? getSprintLabel(item.sprint) : undefined}
                  >
                    {resolvedName}
                  </NavLink>
                );
              })}
          </nav>

          {/* Bottom navigation — scoped users only see Settings */}
          <div className="border-t-2 border-secondary-100 px-3 py-4">
            {bottomNavigation
              .filter((item) => !userAccountId || item.name === 'Settings')
              .map((item) => {
                const enabled = isRouteEnabled(item.href);
                return (
                  <NavLink
                    key={item.name}
                    href={item.href}
                    onClick={handleNavClick}
                    icon={item.icon}
                    activeOnExact
                    disabled={!enabled}
                    sprintLabel={!enabled ? getSprintLabel(item.sprint) : undefined}
                  >
                    {item.name}
                  </NavLink>
                );
              })}
          </div>

          {/* User menu */}
          <div className="border-t-2 border-secondary-100 px-3 py-4">
            <div className="flex items-center gap-3 rounded-xl border-2 border-secondary-100 bg-secondary-50/50 px-3 py-2.5">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 shadow-sm shadow-primary-500/25 sm:h-9 sm:w-9">
                <span className="text-sm font-semibold text-ivory">{initials}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-secondary-900">{displayName}</p>
                <p className="truncate text-xs text-secondary-500">{displayRole}</p>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowLogoutConfirm(true)}
                aria-label="Sign out"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
              </Button>
            </div>
          </div>

          {/* App version */}
          <div className="px-4 pb-3 text-center">
            <p className="text-xs text-secondary-400">
              Web v{WEB_VERSION}
              {API_VERSION ? ` · API v${API_VERSION}` : ''}
            </p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center border-b-2 border-secondary-100 bg-ivory/80 px-4 backdrop-blur-xl sm:h-18 sm:px-6 lg:px-8">
          {/* Mobile: hamburger + logo */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            className="-ml-2 lg:hidden"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </Button>

          {/* Mobile logo - shown only on small screens */}
          <div className="ml-2 lg:hidden">
            <Image
              src="/images/logo.png"
              alt="PowerVision EAP"
              width={120}
              height={35}
              className="h-7 w-auto"
              priority
            />
          </div>

          <div className="flex-1" />

          {/* Quick actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search button */}
            {searchEnabled ? (
              <Button variant="ghost" size="icon" aria-label="Search" asChild>
                <Link href="/dashboard/search">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </Link>
              </Button>
            ) : (
              <SimpleTooltip content={getSprintLabel(2)}>
                <span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Search"
                    className="cursor-not-allowed opacity-50"
                    disabled
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </Button>
                </span>
              </SimpleTooltip>
            )}

            {/* Notifications button */}
            {notificationsEnabled ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                className="relative"
                asChild
              >
                <Link href="/dashboard/notifications">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>
                  <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-danger-500 ring-2 ring-ivory" />
                </Link>
              </Button>
            ) : (
              <SimpleTooltip content={getSprintLabel(2)}>
                <span className="relative">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Notifications"
                    className="cursor-not-allowed opacity-50"
                    disabled
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                      />
                    </svg>
                    <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-secondary-300 ring-2 ring-ivory" />
                  </Button>
                </span>
              </SimpleTooltip>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Toast notifications */}
      <ToastContainer />
    </div>
  );
}
