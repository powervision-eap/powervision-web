'use client';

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

// Mock data - will be replaced with API calls
const stats = [
  {
    label: 'Active Cases',
    value: 142,
    change: '+12%',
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
    label: 'Pending Calls',
    value: 23,
    change: '-5%',
    changeType: 'positive' as const,
    href: '/dashboard/hotline?status=pending',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
      </svg>
    ),
    color: 'info',
  },
  {
    label: "Today's Sessions",
    value: 18,
    change: '+8%',
    changeType: 'positive' as const,
    href: '/dashboard/scheduling?date=today',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    color: 'success',
  },
  {
    label: 'Critical Cases',
    value: 3,
    change: '+1',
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

const recentCases = [
  { id: 'CASE-2024-001', employee: 'Sarah Johnson', type: 'Counseling', status: 'in_progress', priority: 'medium', date: '2024-01-28' },
  { id: 'CASE-2024-002', employee: 'Michael Chen', type: 'Crisis Support', status: 'urgent', priority: 'critical', date: '2024-01-28' },
  { id: 'CASE-2024-003', employee: 'Emily Davis', type: 'Work-Life Balance', status: 'new', priority: 'low', date: '2024-01-27' },
  { id: 'CASE-2024-004', employee: 'Robert Wilson', type: 'Legal Consultation', status: 'scheduled', priority: 'medium', date: '2024-01-27' },
  { id: 'CASE-2024-005', employee: 'Amanda Brown', type: 'Financial Wellness', status: 'completed', priority: 'low', date: '2024-01-26' },
];

const pendingActions = [
  { action: 'Follow up with provider for CASE-2024-001', due: 'Today', urgent: true },
  { action: 'Schedule session for CASE-2024-003', due: 'Tomorrow', urgent: false },
  { action: 'Review crisis protocol for CASE-2024-002', due: 'Today', urgent: true },
  { action: 'Send resources to employee', due: 'This week', urgent: false },
];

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

const statusColors: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'secondary'> = {
  new: 'success',
  in_progress: 'info',
  scheduled: 'warning',
  urgent: 'danger',
  completed: 'secondary',
};

const colorStyles: Record<string, { bg: string; text: string; icon: string }> = {
  primary: { bg: 'bg-primary-50', text: 'text-primary-600', icon: 'bg-primary-100 text-primary-600' },
  info: { bg: 'bg-info-50', text: 'text-info-600', icon: 'bg-info-100 text-info-600' },
  success: { bg: 'bg-success-50', text: 'text-success-600', icon: 'bg-success-100 text-success-600' },
  danger: { bg: 'bg-danger-50', text: 'text-danger-600', icon: 'bg-danger-100 text-danger-600' },
};

export default function DashboardPage() {
  const { addToast } = useToast();

  const handleExport = () => {
    addToast({
      type: 'success',
      title: 'Export started',
      message: 'Dashboard data is being exported. You will be notified when ready.',
    });
  };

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
                  <p className={cn(
                    'mt-1 text-sm font-semibold',
                    stat.changeType === 'positive' ? 'text-success-600' : 'text-danger-600'
                  )}>
                    {stat.change}
                  </p>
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
            {recentCases.map((caseItem) => (
              <div
                key={caseItem.id}
                className="px-6 py-4 flex items-center justify-between hover:bg-secondary-50/50 transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <Avatar name={caseItem.employee} size="md" />
                  <div>
                    <p className="font-semibold text-secondary-900">{caseItem.employee}</p>
                    <p className="text-sm text-secondary-500">
                      {caseItem.id} · {caseItem.type}
                    </p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-4">
                  <Badge variant={statusColors[caseItem.status] || 'secondary'} size="md">
                    {caseItem.status.replace('_', ' ')}
                  </Badge>
                  <span className="text-xs text-secondary-400 font-medium">{caseItem.date}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Pending Actions */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Pending Actions</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {pendingActions.map((item, index) => (
                <div key={index} className="px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200">
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      'w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0',
                      item.urgent ? 'bg-danger-500' : 'bg-secondary-300'
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-secondary-700 font-medium">{item.action}</p>
                      <p className={cn(
                        'text-xs mt-1 font-semibold',
                        item.urgent ? 'text-danger-500' : 'text-secondary-400'
                      )}>
                        Due: {item.due}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-6 py-4 border-t-2 border-secondary-100 bg-secondary-50/30">
              <TextLink href="/dashboard/tasks" variant="arrow">
                View all tasks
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
