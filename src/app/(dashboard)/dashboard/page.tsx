'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { TextLink, CardLink } from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Badge,
  Avatar,
  Button,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { reportsService, DashboardReport } from '@/lib/services';
import { casesService, Case } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

const statusColors: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'secondary'> = {
  open: 'success',
  in_progress: 'info',
  closed: 'secondary',
  cancelled: 'danger',
};

const colorStyles: Record<string, { bg: string; text: string; icon: string }> = {
  primary: { bg: 'bg-primary-50', text: 'text-primary-600', icon: 'bg-primary-100 text-primary-600' },
  info: { bg: 'bg-info-50', text: 'text-info-600', icon: 'bg-info-100 text-info-600' },
  success: { bg: 'bg-success-50', text: 'text-success-600', icon: 'bg-success-100 text-success-600' },
  danger: { bg: 'bg-danger-50', text: 'text-danger-600', icon: 'bg-danger-100 text-danger-600' },
};

const quickLinks = [
  {
    name: 'New Call',
    href: '/dashboard/hotline',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
      </svg>
    ),
    color: 'bg-success-50 text-success-600 border-success-200',
  },
  {
    name: 'New Case',
    href: '/dashboard/cases/new',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
      </svg>
    ),
    color: 'bg-info-50 text-info-600 border-info-200',
  },
  {
    name: 'Schedule',
    href: '/dashboard/scheduling',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    color: 'bg-violet-50 text-violet-600 border-violet-200',
  },
  {
    name: 'Reports',
    href: '/dashboard/reports',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    color: 'bg-warning-50 text-warning-600 border-warning-200',
  },
];

export default function DashboardPage() {
  const { addToast } = useToast();
  const [dashboard, setDashboard] = useState<DashboardReport | null>(null);
  const [recentCases, setRecentCases] = useState<Case[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [dashboardRes, casesRes] = await Promise.all([
          reportsService.getDashboard(),
          casesService.list({ limit: 5, page: 1 }),
        ]);
        setDashboard(dashboardRes.data.data);
        setRecentCases(casesRes.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleExport = () => {
    addToast({
      type: 'success',
      title: 'Export started',
      message: 'Dashboard data is being exported. You will be notified when ready.',
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="h-8 w-48 bg-secondary-200 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-secondary-100 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 h-96 bg-secondary-100 rounded-2xl animate-pulse" />
          <div className="h-96 bg-secondary-100 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-danger-600 mb-4">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  const stats = [
    {
      label: 'Active Cases',
      value: dashboard?.activeCases ?? 0,
      change: '',
      changeType: 'positive' as const,
      href: '/dashboard/cases?status=active',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: 'primary',
    },
    {
      label: 'Total Sessions',
      value: dashboard?.totalSessions ?? 0,
      change: '',
      changeType: 'positive' as const,
      href: '/dashboard/scheduling',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      color: 'info',
    },
    {
      label: 'Utilization Rate',
      value: `${dashboard?.utilizationRate ?? 0}%`,
      change: '',
      changeType: 'positive' as const,
      href: '/dashboard/reports',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      color: 'success',
    },
    {
      label: 'Critical Cases',
      value: dashboard?.criticalCases ?? 0,
      change: '',
      changeType: 'negative' as const,
      href: '/dashboard/cases?priority=critical',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
      color: 'danger',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">Dashboard</h1>
          <p className="mt-1 text-secondary-500">Welcome back! Here&apos;s what&apos;s happening today.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="md" onClick={handleExport}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export
          </Button>
          <Button size="md" asChild>
            <Link href="/dashboard/hotline">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              New Call
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {stats.map((stat) => {
          const colors = colorStyles[stat.color] ?? { icon: '', text: '' };
          return (
            <CardLink key={stat.label} href={stat.href} padding="md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary-500 group-hover:text-secondary-700 transition-colors">{stat.label}</p>
                  <p className="mt-2 text-3xl font-bold text-secondary-900">{stat.value}</p>
                  {stat.change && (
                    <p className={cn(
                      'mt-1 text-sm font-semibold',
                      stat.changeType === 'positive' ? 'text-success-600' : 'text-danger-600'
                    )}>
                      {stat.change}
                    </p>
                  )}
                </div>
                <div className={cn('p-3 rounded-xl transition-transform duration-200 group-hover:scale-110', colors.icon)}>
                  {stat.icon}
                </div>
              </div>
            </CardLink>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Cases */}
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader>
            <CardTitle>Recent Cases</CardTitle>
            <TextLink href="/dashboard/cases" variant="arrow">
              View all
            </TextLink>
          </CardHeader>
          <div className="divide-y divide-secondary-100">
            {recentCases.length > 0 ? recentCases.map((caseItem) => (
              <div
                key={caseItem.id}
                className="px-6 py-4 flex items-center justify-between hover:bg-secondary-50/50 transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <Avatar name={caseItem.caseNumber} size="md" />
                  <div>
                    <p className="font-semibold text-secondary-900">{caseItem.caseNumber}</p>
                    <p className="text-sm text-secondary-500">
                      {caseItem.summary}
                    </p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-4">
                  <Badge variant={statusColors[caseItem.status] || 'secondary'} size="md">
                    {caseItem.status.replace('_', ' ')}
                  </Badge>
                  <span className="text-xs text-secondary-400 font-medium">{new Date(caseItem.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            )) : (
              <p className="px-6 py-8 text-secondary-500 text-center">No recent cases found.</p>
            )}
          </div>
        </Card>

        {/* Summary Panel */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              <div className="px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200">
                <div className="flex items-start gap-3">
                  <div className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 bg-primary-500" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-secondary-700 font-medium">Total Accounts</p>
                    <p className="text-lg font-bold text-secondary-900">{dashboard?.totalAccounts ?? 0}</p>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200">
                <div className="flex items-start gap-3">
                  <div className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 bg-info-500" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-secondary-700 font-medium">Total Employees</p>
                    <p className="text-lg font-bold text-secondary-900">{dashboard?.totalEmployees ?? 0}</p>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200">
                <div className="flex items-start gap-3">
                  <div className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 bg-success-500" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-secondary-700 font-medium">Total Cases</p>
                    <p className="text-lg font-bold text-secondary-900">{dashboard?.totalCases ?? 0}</p>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200">
                <div className="flex items-start gap-3">
                  <div className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 bg-warning-500" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-secondary-700 font-medium">Top Account</p>
                    <p className="text-lg font-bold text-secondary-900">
                      {dashboard?.topAccounts?.[0]?.accountName ?? 'N/A'}
                    </p>
                    {dashboard?.topAccounts?.[0] && (
                      <p className="text-xs text-secondary-500">{dashboard.topAccounts[0].caseCount} cases</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t-2 border-secondary-100 bg-secondary-50/30">
              <TextLink href="/dashboard/reports" variant="arrow">
                View full reports
              </TextLink>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {quickLinks.map((link) => (
              <CardLink
                key={link.name}
                href={link.href}
                padding="md"
                className="flex flex-col items-center gap-3 hover:bg-primary-50/30"
              >
                <div className={cn(
                  'w-14 h-14 rounded-2xl border-2 flex items-center justify-center transition-all duration-200 group-hover:scale-110',
                  link.color
                )}>
                  {link.icon}
                </div>
                <span className="text-sm font-semibold text-secondary-700 group-hover:text-secondary-900 transition-colors">{link.name}</span>
              </CardLink>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
