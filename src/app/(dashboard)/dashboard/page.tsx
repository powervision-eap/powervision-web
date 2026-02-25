'use client';

import Link from 'next/link';
import { CardLink, SimpleTooltip } from '@/components/ui';
import { cn } from '@/lib/cn';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';
import { isRouteEnabled, getSprintLabel } from '@/lib/sprint-config';

const colorStyles: Record<string, { bg: string; text: string; icon: string }> = {
  primary: {
    bg: 'bg-primary-50',
    text: 'text-primary-600',
    icon: 'bg-primary-100 text-primary-600',
  },
  info: { bg: 'bg-info-50', text: 'text-info-600', icon: 'bg-info-100 text-info-600' },
  success: {
    bg: 'bg-success-50',
    text: 'text-success-600',
    icon: 'bg-success-100 text-success-600',
  },
  danger: { bg: 'bg-danger-50', text: 'text-danger-600', icon: 'bg-danger-100 text-danger-600' },
};

const quickLinks = [
  {
    name: 'New Call',
    href: '/dashboard/hotline',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
        />
      </svg>
    ),
    color: 'bg-success-50 text-success-600 border-success-200',
    sprint: 4,
  },
  {
    name: 'New Case',
    href: '/dashboard/cases/new',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
      </svg>
    ),
    color: 'bg-info-50 text-info-600 border-info-200',
    sprint: 4,
  },
  {
    name: 'Schedule',
    href: '/dashboard/scheduling',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
    color: 'bg-violet-50 text-violet-600 border-violet-200',
    sprint: 6,
  },
  {
    name: 'Reports',
    href: '/dashboard/reports',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    ),
    color: 'bg-warning-50 text-warning-600 border-warning-200',
    sprint: 7,
  },
];

export default function DashboardPage() {
  const { addToast } = useToast();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.roleEntity?.adminAccess === true;

  const handleExport = () => {
    addToast({
      type: 'info',
      title: 'Coming soon',
      message: 'Export will be available in Sprint 7.',
    });
  };

  const stats = [
    {
      label: 'Active Cases',
      value: 0,
      change: '',
      changeType: 'positive' as const,
      href: '/dashboard/cases?status=active',
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
      color: 'primary',
      sprint: 4,
    },
    {
      label: 'Total Sessions',
      value: 0,
      change: '',
      changeType: 'positive' as const,
      href: '/dashboard/scheduling',
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
      color: 'info',
      sprint: 5,
    },
    {
      label: 'Utilization Rate',
      value: '0%',
      change: '',
      changeType: 'positive' as const,
      href: '/dashboard/reports',
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
      color: 'success',
      sprint: 7,
    },
    {
      label: 'Critical Cases',
      value: 0,
      change: '',
      changeType: 'negative' as const,
      href: '/dashboard/cases?priority=critical',
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      ),
      color: 'danger',
      sprint: 6,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Dashboard</h1>
          <p className="mt-1 text-secondary-500">
            Welcome back! Here&apos;s what&apos;s happening today.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="md" onClick={handleExport}>
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Export
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {stats.map((stat) => {
          const colors = colorStyles[stat.color] ?? { icon: '', text: '' };
          const enabled = isRouteEnabled(stat.href);

          const cardContent = (
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-secondary-500 transition-colors group-hover:text-secondary-700">
                  {stat.label}
                </p>
                <p className="mt-2 text-3xl font-bold text-secondary-900">{stat.value}</p>
                {stat.change && (
                  <p
                    className={cn(
                      'mt-1 text-sm font-semibold',
                      stat.changeType === 'positive' ? 'text-success-600' : 'text-danger-600',
                    )}
                  >
                    {stat.change}
                  </p>
                )}
              </div>
              <div
                className={cn(
                  'rounded-xl p-3 transition-transform duration-200',
                  enabled ? 'group-hover:scale-110' : '',
                  colors.icon,
                )}
              >
                {stat.icon}
              </div>
            </div>
          );

          return (
            <SimpleTooltip key={stat.label} content={!enabled ? getSprintLabel(stat.sprint) : ''}>
              {enabled ? (
                <Link
                  href={stat.href}
                  className={cn(
                    'group block rounded-2xl border-2 bg-ivory p-6 transition-all duration-200',
                    'cursor-pointer border-secondary-100 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/10',
                  )}
                >
                  {cardContent}
                </Link>
              ) : (
                <div
                  className={cn(
                    'group block rounded-2xl border-2 bg-ivory p-6 transition-all duration-200',
                    'cursor-not-allowed border-secondary-100 opacity-50',
                  )}
                >
                  {cardContent}
                </div>
              )}
            </SimpleTooltip>
          );
        })}
      </div>

      {/* Primary Actions — Admin roles with adminAccess flag */}
      {isSuperAdmin && (
        <div className="grid gap-4 sm:grid-cols-2">
          <CardLink href="/dashboard/users" padding="md" className="bg-ivory hover:bg-primary-50">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-secondary-900">User Management</p>
                <p className="text-sm text-secondary-500">Add and manage staff accounts</p>
              </div>
            </div>
          </CardLink>
          <CardLink
            href="/dashboard/settings/roles"
            padding="md"
            className="bg-ivory hover:bg-primary-50"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-secondary-900">Role Permissions</p>
                <p className="text-sm text-secondary-500">Configure access rights</p>
              </div>
            </div>
          </CardLink>
        </div>
      )}

      {/* Quick Actions */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {quickLinks.map((link) => {
              const enabled = isRouteEnabled(link.href);

              const cardContent = (
                <>
                  <div
                    className={cn(
                      'flex h-14 w-14 items-center justify-center rounded-2xl border-2 transition-all duration-200',
                      enabled ? 'group-hover:scale-110' : '',
                      link.color,
                    )}
                  >
                    {link.icon}
                  </div>
                  <span className="text-sm font-semibold text-secondary-700 transition-colors group-hover:text-secondary-900">
                    {link.name}
                  </span>
                </>
              );

              return (
                <SimpleTooltip
                  key={link.name}
                  content={!enabled ? getSprintLabel(link.sprint) : ''}
                >
                  {enabled ? (
                    <Link
                      href={link.href}
                      className={cn(
                        'flex flex-col items-center gap-3 rounded-2xl border-2 p-6 transition-all duration-200',
                        'group cursor-pointer border-secondary-100 bg-ivory hover:bg-primary-50/30',
                      )}
                    >
                      {cardContent}
                    </Link>
                  ) : (
                    <div
                      className={cn(
                        'flex flex-col items-center gap-3 rounded-2xl border-2 p-6 transition-all duration-200',
                        'cursor-not-allowed border-secondary-100 bg-ivory opacity-50',
                      )}
                    >
                      {cardContent}
                    </div>
                  )}
                </SimpleTooltip>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
