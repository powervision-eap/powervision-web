'use client';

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

const loginHistory = [
  { id: 1, action: 'Successful login', device: 'Chrome on MacBook Pro', location: 'New York, NY', ip: '192.168.1.xxx', timestamp: 'Today at 9:15 AM', status: 'success' },
  { id: 2, action: 'Successful login', device: 'Safari on iPhone', location: 'New York, NY', ip: '192.168.1.xxx', timestamp: 'Yesterday at 6:42 PM', status: 'success' },
  { id: 3, action: 'Password changed', device: 'Chrome on MacBook Pro', location: 'New York, NY', ip: '192.168.1.xxx', timestamp: 'Jan 25, 2024 at 2:30 PM', status: 'success' },
  { id: 4, action: 'Failed login attempt', device: 'Unknown', location: 'Unknown', ip: '45.xxx.xxx.xxx', timestamp: 'Jan 24, 2024 at 11:15 PM', status: 'failed' },
  { id: 5, action: 'Successful login', device: 'Firefox on Windows PC', location: 'Boston, MA', ip: '10.0.0.xxx', timestamp: 'Jan 24, 2024 at 3:20 PM', status: 'success' },
  { id: 6, action: '2FA enabled', device: 'Chrome on MacBook Pro', location: 'New York, NY', ip: '192.168.1.xxx', timestamp: 'Jan 20, 2024 at 10:00 AM', status: 'success' },
  { id: 7, action: 'Session expired', device: 'Safari on iPad', location: 'New York, NY', ip: '192.168.1.xxx', timestamp: 'Jan 18, 2024 at 5:00 PM', status: 'info' },
  { id: 8, action: 'Failed login attempt', device: 'Unknown', location: 'Unknown', ip: '123.xxx.xxx.xxx', timestamp: 'Jan 15, 2024 at 8:30 AM', status: 'failed' },
];

const statusConfig = {
  success: { variant: 'success' as const, icon: '✓' },
  failed: { variant: 'danger' as const, icon: '✕' },
  info: { variant: 'info' as const, icon: 'i' },
};

export default function LoginHistoryPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Login History"
        description="Review recent account activity"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Security', href: '/dashboard/settings' },
          { label: 'History' },
        ]}
        actions={
          <Button variant="outline" size="sm">Download Log</Button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Logins</p>
          <p className="text-2xl font-bold text-secondary-900 mt-1">42</p>
          <p className="text-xs text-secondary-400 mt-1">Last 30 days</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Failed Attempts</p>
          <p className="text-2xl font-bold text-danger-600 mt-1">2</p>
          <p className="text-xs text-secondary-400 mt-1">Last 30 days</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Unique Locations</p>
          <p className="text-2xl font-bold text-secondary-900 mt-1">3</p>
          <p className="text-xs text-secondary-400 mt-1">Last 30 days</p>
        </Card>
      </div>

      {/* Activity Log */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Log</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {loginHistory.map((event) => {
              const status = statusConfig[event.status as keyof typeof statusConfig];
              return (
                <div
                  key={event.id}
                  className={cn(
                    'px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200',
                    event.status === 'failed' && 'bg-danger-50/30'
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold mt-0.5',
                        event.status === 'success' && 'bg-success-100 text-success-600',
                        event.status === 'failed' && 'bg-danger-100 text-danger-600',
                        event.status === 'info' && 'bg-info-100 text-info-600'
                      )}>
                        {status.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-secondary-900">{event.action}</p>
                          <Badge variant={status.variant} size="sm">
                            {event.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-secondary-500 mt-1">{event.device}</p>
                        <p className="text-xs text-secondary-400 mt-1">
                          {event.location} · IP: {event.ip}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-secondary-500 whitespace-nowrap">{event.timestamp}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
        <div className="px-6 py-4 border-t-2 border-secondary-100 bg-secondary-50/30 text-center">
          <Button variant="ghost" size="sm">Load More</Button>
        </div>
      </Card>
    </div>
  );
}
