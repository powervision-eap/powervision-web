'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
} from '@/components/ui';
import { cn } from '@/lib/cn';

const notifications = [
  {
    id: 'NOTIF-001',
    type: 'critical',
    title: 'New Critical Case Reported',
    message: 'A new high-risk case has been reported and requires immediate attention.',
    link: '/dashboard/critical-cases',
    read: false,
    timestamp: '5 minutes ago',
  },
  {
    id: 'NOTIF-002',
    type: 'case',
    title: 'Case CASE-045 Updated',
    message: 'Dr. Sarah Smith added new session notes to case CASE-045.',
    link: '/dashboard/cases/CASE-045',
    read: false,
    timestamp: '1 hour ago',
  },
  {
    id: 'NOTIF-003',
    type: 'schedule',
    title: 'Appointment Reminder',
    message: 'You have 3 appointments scheduled for tomorrow.',
    link: '/dashboard/scheduling',
    read: false,
    timestamp: '2 hours ago',
  },
  {
    id: 'NOTIF-004',
    type: 'service',
    title: 'Service Order Approved',
    message: 'Service order SO-002 has been approved and is ready for scheduling.',
    link: '/dashboard/service-orders',
    read: true,
    timestamp: '4 hours ago',
  },
  {
    id: 'NOTIF-005',
    type: 'system',
    title: 'System Maintenance Scheduled',
    message: 'System maintenance is scheduled for Sunday 2:00 AM - 4:00 AM EST.',
    link: null,
    read: true,
    timestamp: 'Yesterday',
  },
  {
    id: 'NOTIF-006',
    type: 'employee',
    title: 'New Employee Registration',
    message: '15 new employees from Acme Corporation are pending approval.',
    link: '/dashboard/employees/pending',
    read: true,
    timestamp: 'Yesterday',
  },
  {
    id: 'NOTIF-007',
    type: 'report',
    title: 'Monthly Report Ready',
    message: 'January 2025 utilization report is now available.',
    link: '/dashboard/reports/utilization',
    read: true,
    timestamp: '2 days ago',
  },
];

const typeConfig = {
  critical: { label: 'Critical', variant: 'danger' as const, icon: '⚠️' },
  case: { label: 'Case', variant: 'default' as const, icon: '📋' },
  schedule: { label: 'Schedule', variant: 'info' as const, icon: '📅' },
  service: { label: 'Service', variant: 'success' as const, icon: '📝' },
  system: { label: 'System', variant: 'secondary' as const, icon: '⚙️' },
  employee: { label: 'Employee', variant: 'warning' as const, icon: '👤' },
  report: { label: 'Report', variant: 'info' as const, icon: '📊' },
};

export default function NotificationsPage() {
  const [filter, setFilter] = useState('all');
  const [notificationList, setNotificationList] = useState(notifications);

  const unreadCount = notificationList.filter((n) => !n.read).length;

  const filteredNotifications =
    filter === 'all'
      ? notificationList
      : filter === 'unread'
        ? notificationList.filter((n) => !n.read)
        : notificationList.filter((n) => n.type === filter);

  const markAsRead = (id: string) => {
    setNotificationList(notificationList.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllAsRead = () => {
    setNotificationList(notificationList.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description={`${unreadCount} unread notifications`}
        breadcrumbs={[{ label: 'Notifications' }]}
        actions={
          <Button variant="outline" onClick={markAllAsRead} disabled={unreadCount === 0}>
            Mark All as Read
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['all', 'unread', 'critical', 'case', 'schedule', 'system'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
              filter === f
                ? 'bg-primary-600 text-ivory'
                : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f === 'unread' && unreadCount > 0 && (
              <span className="ml-2 rounded-full bg-danger-500 px-1.5 py-0.5 text-xs text-ivory">
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <Card>
        <CardHeader>
          <CardTitle>All Notifications ({filteredNotifications.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {filteredNotifications.length === 0 ? (
            <div className="p-8 text-center text-secondary-500">No notifications to display</div>
          ) : (
            <div className="divide-y divide-secondary-100">
              {filteredNotifications.map((notification) => {
                const type = typeConfig[notification.type as keyof typeof typeConfig];
                return (
                  <div
                    key={notification.id}
                    className={cn(
                      'p-4 transition-all duration-200 sm:p-6',
                      !notification.read && 'bg-primary-50/50',
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div className="text-2xl">{type.icon}</div>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center gap-2">
                          <p
                            className={cn(
                              'font-medium',
                              notification.read ? 'text-secondary-700' : 'text-secondary-900',
                            )}
                          >
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <span className="h-2 w-2 rounded-full bg-primary-500" />
                          )}
                        </div>
                        <p className="mb-2 text-sm text-secondary-500">{notification.message}</p>
                        <div className="flex items-center gap-3">
                          <Badge variant={type.variant} size="sm">
                            {type.label}
                          </Badge>
                          <span className="text-xs text-secondary-400">
                            {notification.timestamp}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {notification.link && (
                          <Button variant="outline" size="sm" asChild>
                            <Link href={notification.link}>View</Link>
                          </Button>
                        )}
                        {!notification.read && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => markAsRead(notification.id)}
                          >
                            Mark Read
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
