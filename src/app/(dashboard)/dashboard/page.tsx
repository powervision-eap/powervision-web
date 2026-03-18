'use client';

import { CardLink } from '@/components/ui';
import { shallow } from 'zustand/shallow';
import { useAuthStore } from '@/stores/auth-store';
import { getRoleGroup, type RoleGroup } from '@/lib/dashboard-role-utils';
import { isRouteEnabled, getSprintLabel } from '@/lib/sprint-config';

// ─── Card data types ──────────────────────────────────────────────────────────

interface DashboardCardData {
  href: string;
  icon: React.ReactNode;
  label: string;
  description: string;
  sprint: number;
  /** PV module key — when set, card is only shown if user can(module, 'navigate') */
  module?: string;
}

// ─── Shared UI primitives ─────────────────────────────────────────────────────

function ActionCard({ href, icon, label, description }: Omit<DashboardCardData, 'sprint'>) {
  return (
    <CardLink href={href} padding="md" className="bg-ivory hover:bg-primary-50">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
          {icon}
        </div>
        <div>
          <p className="font-semibold text-secondary-900">{label}</p>
          <p className="text-sm text-secondary-500">{description}</p>
        </div>
      </div>
    </CardLink>
  );
}

function ComingSoonCard({ icon, label, description, sprint }: Omit<DashboardCardData, 'href'>) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border-2 border-secondary-100 bg-ivory p-4 opacity-50">
      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-secondary-100 text-secondary-400">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="font-semibold text-secondary-500">{label}</p>
        <p className="text-sm text-secondary-400">{description}</p>
        <p className="mt-0.5 text-xs font-medium text-secondary-400">{getSprintLabel(sprint)}</p>
      </div>
    </div>
  );
}

/**
 * Renders a list of dashboard cards split into "Available Now" and "Coming Soon"
 * sections. Two-layer filter:
 *  1. Sprint gate  — future-sprint cards are always "Coming Soon"
 *  2. Permission gate — among sprint-enabled cards, module-gated cards require
 *     canNavigate permission (admins bypass this layer and see everything)
 */
function DashboardPanel({ cards }: { cards: DashboardCardData[] }) {
  // Single Zustand subscription with shallow equality — avoids two separate
  // subscriptions and prevents a new object reference on every store mutation
  // from triggering unnecessary re-renders.
  const { can, isAdmin } = useAuthStore(
    (s) => ({
      can: s.can,
      isAdmin: s.user?.roleEntity?.adminAccess === true,
    }),
    shallow,
  );

  // Layer 1: Sprint gate — future-sprint cards are always "Coming Soon"
  const sprintEnabled = cards.filter((c) => isRouteEnabled(c.href));
  const comingSoon = cards.filter((c) => !isRouteEnabled(c.href));

  // Layer 2: Permission gate — among sprint-enabled cards, check canNavigate
  // Cards that are sprint-enabled but user lacks permission are hidden (not shown at all)
  const enabled = sprintEnabled.filter((c) => {
    if (isAdmin) return true; // Admin sees all sprint-enabled cards
    if (!c.module) return true; // No module gate → visible if sprint allows
    return can(c.module, 'navigate'); // Check module permission
  });

  // Defensive: this branch is unreachable today — every dashboard component
  // defines at least "My Profile" and "Change Password" at sprint:1 with no
  // module gate, guaranteeing enabled.length >= 2. It remains here to guard
  // against future dashboards where all cards might be module-gated, which
  // would otherwise produce a blank page. If cards.length === 0 that would
  // be the true precondition, but checking enabled+comingSoon is safer.
  if (enabled.length === 0 && comingSoon.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-8 text-center">
        <p className="text-secondary-500">
          No modules are currently available for your role. Please contact your administrator for
          access.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {enabled.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-secondary-900">Available Now</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {enabled.map((card) => (
              // Use label as key — two cards can share the same href (e.g.
              // Account Management and EAP Contracts both point to
              // /dashboard/accounts until a dedicated contracts route exists).
              <ActionCard key={card.label} {...card} />
            ))}
          </div>
        </div>
      )}
      {comingSoon.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-secondary-900">Coming Soon</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {comingSoon.map((card) => (
              <ComingSoonCard key={card.label} {...card} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Icon helpers (kept inline to avoid a separate file) ─────────────────────

const icons = {
  users: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  ),
  shield: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
      />
    </svg>
  ),
  clipboard: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
      />
    </svg>
  ),
  branding: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
      />
    </svg>
  ),
  email: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  ),
  profile: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  ),
  password: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
      />
    </svg>
  ),
  cases: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  ),
  accounts: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
      />
    </svg>
  ),
  employees: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  ),
  reports: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
      />
    </svg>
  ),
  sessions: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  ),
  criticalCases: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
      />
    </svg>
  ),
  hotline: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
      />
    </svg>
  ),
  link: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
      />
    </svg>
  ),
  training: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
      />
    </svg>
  ),
  participants: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  ),
  surveys: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
      />
    </svg>
  ),
  billing: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  ),
  contracts: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"
      />
    </svg>
  ),
  money: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  heart: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
      />
    </svg>
  ),
  wellness: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
      />
    </svg>
  ),
};

// ─── Role-specific card definitions ──────────────────────────────────────────

function AdminDashboard({ isAdmin }: { isAdmin: boolean }) {
  const cards: DashboardCardData[] = [
    {
      href: '/dashboard/users',
      label: 'User Management',
      description: 'Invite and manage staff accounts',
      sprint: 1,
      icon: icons.users,
    },
    {
      href: '/dashboard/settings/roles',
      label: 'Role Permissions',
      description: 'Configure module access rights',
      sprint: 1,
      icon: icons.shield,
    },
    ...(isAdmin
      ? ([
          {
            href: '/dashboard/settings/audit-logs',
            label: 'Audit Logs',
            description: 'Review system activity trail',
            sprint: 1,
            icon: icons.clipboard,
          },
          {
            href: '/dashboard/settings/branding',
            label: 'Branding',
            description: 'Customize platform appearance',
            sprint: 2,
            icon: icons.branding,
          },
          {
            href: '/dashboard/settings/email-templates',
            label: 'Email Templates',
            description: 'Manage notification templates',
            sprint: 1,
            icon: icons.email,
          },
        ] as DashboardCardData[])
      : []),
    {
      href: '/dashboard/settings/profile',
      label: 'My Profile',
      description: 'Update your account details',
      sprint: 1,
      icon: icons.profile,
    },
    {
      href: '/dashboard/cases',
      label: 'Case Management',
      description: 'View and manage all EAP cases',
      sprint: 4,
      module: 'session_log',
      icon: icons.cases,
    },
    {
      href: '/dashboard/accounts',
      label: 'Accounts',
      description: 'Manage corporate client accounts',
      sprint: 2,
      module: 'account_management',
      icon: icons.accounts,
    },
    {
      href: '/dashboard/employees',
      label: 'Employees',
      description: 'Manage employee directory',
      sprint: 3,
      module: 'employee_bulk_upload',
      icon: icons.employees,
    },
    {
      href: '/dashboard/reports',
      label: 'Reports',
      description: 'Utilization and analytics',
      sprint: 2,
      module: 'regular_reports',
      icon: icons.reports,
    },
    {
      href: '/dashboard/service-orders',
      label: 'Service Orders',
      description: 'Organizational service requests',
      sprint: 3,
      module: 'org_services_portal',
      icon: icons.clipboard,
    },
    {
      href: '/dashboard/hotline',
      label: 'Hotline Portal',
      description: 'Log and manage incoming calls',
      sprint: 4,
      module: 'hotline_portal',
      icon: icons.hotline,
    },
    {
      href: '/dashboard/scheduling',
      label: 'Scheduling',
      description: 'Schedule counseling appointments',
      sprint: 5,
      module: 'scheduler_portal',
      icon: icons.sessions,
    },
    {
      href: '/dashboard/critical-cases',
      label: 'Critical Cases',
      description: 'Monitor high-risk cases',
      sprint: 6,
      module: 'critical_case',
      icon: icons.criticalCases,
    },
  ];

  return <DashboardPanel cards={cards} />;
}

function CounselingDashboard({ isManager }: { isManager: boolean }) {
  const cards: DashboardCardData[] = [
    {
      href: '/dashboard/settings/profile',
      label: 'My Profile',
      description: 'Update your account details',
      sprint: 1,
      icon: icons.profile,
    },
    {
      href: '/dashboard/settings/change-password',
      label: 'Change Password',
      description: 'Update your login credentials',
      sprint: 1,
      icon: icons.password,
    },
    {
      href: '/dashboard/cases',
      label: 'My Cases',
      description: 'View and manage assigned cases',
      sprint: 4,
      module: 'session_log',
      icon: icons.cases,
    },
    {
      href: '/dashboard/scheduling',
      label: 'Sessions',
      description: 'Schedule and log counseling sessions',
      sprint: 5,
      module: 'scheduler_portal',
      icon: icons.sessions,
    },
    {
      href: '/dashboard/critical-cases',
      label: 'Critical Cases',
      description: 'Monitor high-risk cases',
      sprint: 6,
      module: 'critical_case',
      icon: icons.criticalCases,
    },
    {
      href: '/dashboard/counselor-availability',
      label: 'Counselor Availability',
      description: 'Manage counselor schedules and availability',
      sprint: 4,
      module: 'counselor_availability',
      icon: icons.sessions,
    },
    ...(isManager
      ? ([
          {
            href: '/dashboard/reports',
            label: 'Reports',
            description: 'Counseling utilization reports',
            sprint: 2,
            module: 'regular_reports',
            icon: icons.reports,
          },
        ] as DashboardCardData[])
      : []),
  ];

  return <DashboardPanel cards={cards} />;
}

function HotlineDashboard({ isManager }: { isManager: boolean }) {
  const cards: DashboardCardData[] = [
    {
      href: '/dashboard/settings/profile',
      label: 'My Profile',
      description: 'Update your account details',
      sprint: 1,
      icon: icons.profile,
    },
    {
      href: '/dashboard/settings/change-password',
      label: 'Change Password',
      description: 'Update your login credentials',
      sprint: 1,
      icon: icons.password,
    },
    {
      href: '/dashboard/hotline',
      label: 'Hotline Portal',
      description: 'Log and manage incoming calls',
      sprint: 4,
      module: 'hotline_portal',
      icon: icons.hotline,
    },
    {
      href: '/dashboard/cases',
      label: 'Case Linking',
      description: 'Link calls to existing cases',
      sprint: 4,
      module: 'session_log',
      icon: icons.link,
    },
    {
      href: '/dashboard/scheduling',
      label: 'Quick Booking',
      description: 'Schedule appointments for callers',
      sprint: 5,
      module: 'scheduler_portal',
      icon: icons.sessions,
    },
    {
      href: '/dashboard/hotline/session-log',
      label: 'Hotline Session Log',
      description: 'Log and review hotline session details',
      sprint: 4,
      module: 'hotline_session_log',
      icon: icons.cases,
    },
    ...(isManager
      ? ([
          {
            href: '/dashboard/reports',
            label: 'Reports',
            description: 'Hotline activity and exception reports',
            sprint: 2,
            module: 'regular_reports',
            icon: icons.reports,
          },
        ] as DashboardCardData[])
      : []),
  ];

  return <DashboardPanel cards={cards} />;
}

function AccountDashboard() {
  const cards: DashboardCardData[] = [
    {
      href: '/dashboard/settings/profile',
      label: 'My Profile',
      description: 'Update your account details',
      sprint: 1,
      icon: icons.profile,
    },
    {
      href: '/dashboard/settings/change-password',
      label: 'Change Password',
      description: 'Update your login credentials',
      sprint: 1,
      icon: icons.password,
    },
    {
      href: '/dashboard/accounts',
      label: 'Accounts',
      description: 'Manage corporate client accounts',
      sprint: 2,
      module: 'account_management',
      icon: icons.accounts,
    },
    {
      href: '/dashboard/employees',
      label: 'Employees',
      description: 'Manage employee registrations',
      sprint: 3,
      module: 'employee_bulk_upload',
      icon: icons.employees,
    },
    {
      // Dedicated contracts route does not exist yet (Sprint 3+).
      // Using a distinct href keeps the React key unique and correctly
      // places this card in the "Coming Soon" bucket until the route lands.
      href: '/dashboard/contracts',
      label: 'Contracts',
      description: 'Track service agreements',
      sprint: 3,
      module: 'account_management',
      icon: icons.contracts,
    },
    {
      href: '/dashboard/service-orders',
      label: 'Service Orders',
      description: 'Manage organizational service requests',
      sprint: 3,
      module: 'org_services_portal',
      icon: icons.clipboard,
    },
    {
      href: '/dashboard/reports',
      label: 'Reports',
      description: 'Account and utilization reports',
      sprint: 2,
      module: 'regular_reports',
      icon: icons.reports,
    },
  ];

  return <DashboardPanel cards={cards} />;
}

function TrainingDashboard({ isManager }: { isManager: boolean }) {
  const cards: DashboardCardData[] = [
    {
      href: '/dashboard/settings/profile',
      label: 'My Profile',
      description: 'Update your account details',
      sprint: 1,
      icon: icons.profile,
    },
    {
      href: '/dashboard/settings/change-password',
      label: 'Change Password',
      description: 'Update your login credentials',
      sprint: 1,
      icon: icons.password,
    },
    {
      href: '/dashboard/training',
      label: 'Training Programs',
      description: 'Manage and schedule training sessions',
      sprint: 5,
      icon: icons.training,
    },
    {
      href: '/dashboard/training/participants',
      label: 'Participant Management',
      description: 'Track enrollments and attendance',
      sprint: 5,
      icon: icons.participants,
    },
    {
      href: '/dashboard/surveys',
      label: 'Surveys',
      description: 'Post-training feedback and screenings',
      sprint: 6,
      icon: icons.surveys,
    },
    {
      href: '/dashboard/service-orders',
      label: 'Service Orders',
      description: 'Manage organizational service requests',
      sprint: 3,
      module: 'org_services_portal',
      icon: icons.clipboard,
    },
    ...(isManager
      ? ([
          {
            href: '/dashboard/reports',
            label: 'Reports',
            description: 'Training utilization and outcomes',
            sprint: 2,
            module: 'regular_reports',
            icon: icons.reports,
          },
        ] as DashboardCardData[])
      : []),
  ];

  return <DashboardPanel cards={cards} />;
}

function AccountingDashboard({ isManager }: { isManager: boolean }) {
  const cards: DashboardCardData[] = [
    {
      href: '/dashboard/settings/profile',
      label: 'My Profile',
      description: 'Update your account details',
      sprint: 1,
      icon: icons.profile,
    },
    {
      href: '/dashboard/settings/change-password',
      label: 'Change Password',
      description: 'Update your login credentials',
      sprint: 1,
      icon: icons.password,
    },
    {
      href: '/dashboard/accounts',
      label: 'Account Management',
      description: 'Manage corporate client accounts',
      sprint: 2,
      module: 'account_management',
      icon: icons.accounts,
    },
    {
      // EAP Contract is managed within /dashboard/accounts until a dedicated
      // contracts route is created (Sprint 3+). The distinct module key means
      // this card only appears when the user has navigate on eap_contract.
      href: '/dashboard/accounts',
      label: 'EAP Contracts',
      description: 'View and manage EAP service contracts',
      sprint: 2,
      module: 'eap_contract',
      icon: icons.contracts,
    },
    {
      href: '/dashboard/billing',
      label: 'Billing & Invoices',
      description: 'Generate and track client invoices',
      sprint: 7,
      icon: icons.billing,
    },
    {
      href: '/dashboard/service-orders/session-log',
      label: 'Org Services Session Log',
      description: 'Review organizational service records',
      sprint: 5,
      module: 'org_services_log',
      icon: icons.cases,
    },
    {
      href: '/dashboard/reports',
      label: 'Utilization Reports',
      description: 'Session and service usage data',
      sprint: 2,
      module: 'regular_reports',
      icon: icons.reports,
    },
    ...(isManager
      ? ([
          {
            href: '/dashboard/reports/utilization',
            label: 'Detailed Utilization',
            description: 'Granular session and service usage data',
            sprint: 2,
            module: 'utilization_reports',
            icon: icons.money,
          },
        ] as DashboardCardData[])
      : []),
  ];

  return <DashboardPanel cards={cards} />;
}

function EmployeeDashboard() {
  const cards: DashboardCardData[] = [
    {
      href: '/dashboard/settings/profile',
      label: 'My Profile',
      description: 'Update your account details',
      sprint: 1,
      icon: icons.profile,
    },
    {
      href: '/dashboard/settings/change-password',
      label: 'Change Password',
      description: 'Update your login credentials',
      sprint: 1,
      icon: icons.password,
    },
    {
      href: '/dashboard/counseling/request',
      label: 'Request Counseling',
      description: 'Submit a confidential EAP referral',
      sprint: 4,
      icon: icons.heart,
    },
    {
      href: '/dashboard/scheduling/my-sessions',
      label: 'My Sessions',
      description: 'View upcoming and past appointments',
      sprint: 5,
      icon: icons.sessions,
    },
    {
      href: '/dashboard/wellness',
      label: 'Wellness Resources',
      description: 'Self-help tools and articles',
      sprint: 6,
      icon: icons.wellness,
    },
    {
      href: '/dashboard/surveys',
      label: 'Surveys',
      description: 'Complete wellness and satisfaction surveys',
      sprint: 6,
      icon: icons.surveys,
    },
    // ── HR / People Leader cards (module-gated) ────────────────────────────
    // These cards appear only when the user has the matching canNavigate
    // permission — i.e. Regular_User_Admin. Regular_User (cmsAccess=false)
    // never has these permissions and will not see these cards.
    {
      href: '/dashboard/accounts',
      label: 'Accounts',
      description: "View your company's EAP account",
      sprint: 2,
      module: 'account_management',
      icon: icons.accounts,
    },
    {
      href: '/dashboard/employees',
      label: 'Employees',
      description: 'Manage employee registrations',
      sprint: 3,
      module: 'employee_bulk_upload',
      icon: icons.employees,
    },
    {
      href: '/dashboard/reports',
      label: 'Reports',
      description: 'Utilization and analytics',
      sprint: 2,
      module: 'regular_reports',
      icon: icons.reports,
    },
  ];

  return <DashboardPanel cards={cards} />;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user } = useAuthStore();
  const roleGroup = getRoleGroup(user?.role);
  const displayName = user?.roleEntity?.displayName ?? '—';
  const isAdminAccess = user?.roleEntity?.adminAccess === true;
  const firstName = user?.firstName ?? 'there';

  const headingMap: Record<RoleGroup, string> = {
    admin: 'Administrator Dashboard',
    counseling: 'EAP Counseling Dashboard',
    hotline: 'Hotline Portal',
    account: 'Account Management Dashboard',
    training: 'Training Services Dashboard',
    accounting: 'Accounting Dashboard',
    client: 'Employee Portal',
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-900 sm:text-3xl">
          {headingMap[roleGroup]}
        </h1>
        <p className="mt-1 text-secondary-500">
          Welcome back, <span className="font-medium text-secondary-700">{firstName}</span> ·{' '}
          <span className="text-sm">{displayName}</span>
        </p>
      </div>

      {/* Role-specific content */}
      {roleGroup === 'admin' && <AdminDashboard isAdmin={isAdminAccess} />}
      {roleGroup === 'counseling' && (
        <CounselingDashboard isManager={user?.role === 'EAPCounseling_Manager'} />
      )}
      {roleGroup === 'hotline' && (
        <HotlineDashboard isManager={user?.role === 'EAPIntakeSupport_Manager'} />
      )}
      {roleGroup === 'account' && <AccountDashboard />}
      {roleGroup === 'training' && (
        <TrainingDashboard isManager={user?.role === 'TrainingServices_Manager'} />
      )}
      {roleGroup === 'accounting' && (
        <AccountingDashboard isManager={user?.role === 'Accounting_Manager'} />
      )}
      {roleGroup === 'client' && <EmployeeDashboard />}
    </div>
  );
}
