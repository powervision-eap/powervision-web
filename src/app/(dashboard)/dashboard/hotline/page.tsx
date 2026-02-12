'use client';

import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  Avatar,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  CardLink,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { cn } from '@/lib/cn';

// Mock data
const stats = [
  {
    label: 'Pending Calls',
    value: 8,
    change: '-2',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
      </svg>
    ),
    color: 'info',
  },
  {
    label: 'In Progress',
    value: 3,
    change: '+1',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
      </svg>
    ),
    color: 'primary',
  },
  {
    label: 'Resolved Today',
    value: 24,
    change: '+18%',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'success',
  },
  {
    label: 'Avg Wait Time',
    value: '2:34',
    change: '-30s',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'danger',
  },
];

const callQueue = [
  { id: 'CALL-001', caller: 'Sarah Johnson', phone: '(555) 123-4567', reason: 'Counseling Request', waitTime: '5:23', status: 'waiting', priority: 'normal', account: 'Acme Corp' },
  { id: 'CALL-002', caller: 'Anonymous', phone: 'Private', reason: 'Crisis Support', waitTime: '2:45', status: 'waiting', priority: 'urgent', account: 'Tech Solutions' },
  { id: 'CALL-003', caller: 'Michael Chen', phone: '(555) 987-6543', reason: 'Schedule Appointment', waitTime: '1:12', status: 'waiting', priority: 'normal', account: 'Global Industries' },
  { id: 'CALL-004', caller: 'Emily Davis', phone: '(555) 456-7890', reason: 'Follow-up Question', waitTime: '0:45', status: 'waiting', priority: 'low', account: 'StartUp Inc' },
  { id: 'CALL-005', caller: 'Robert Wilson', phone: '(555) 321-0987', reason: 'Legal Consultation', waitTime: '8:15', status: 'in_progress', priority: 'normal', account: 'Healthcare Plus', agent: 'John Doe' },
  { id: 'CALL-006', caller: 'Jennifer Martinez', phone: '(555) 654-3210', reason: 'Financial Question', waitTime: '3:22', status: 'in_progress', priority: 'normal', account: 'Acme Corp', agent: 'Jane Smith' },
  { id: 'CALL-007', caller: 'David Kim', phone: '(555) 789-0123', reason: 'Work-Life Balance', waitTime: '1:58', status: 'in_progress', priority: 'normal', account: 'Tech Solutions', agent: 'Mike Johnson' },
];

const colorStyles: Record<string, { bg: string; text: string; icon: string }> = {
  primary: { bg: 'bg-primary-50', text: 'text-primary-600', icon: 'bg-primary-100 text-primary-600' },
  info: { bg: 'bg-info-50', text: 'text-info-600', icon: 'bg-info-100 text-info-600' },
  success: { bg: 'bg-success-50', text: 'text-success-600', icon: 'bg-success-100 text-success-600' },
  danger: { bg: 'bg-danger-50', text: 'text-danger-600', icon: 'bg-danger-100 text-danger-600' },
};

const priorityColors: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'secondary'> = {
  low: 'secondary',
  normal: 'info',
  urgent: 'danger',
};

export default function HotlinePage() {
  const waitingCalls = callQueue.filter(c => c.status === 'waiting');
  const activeCalls = callQueue.filter(c => c.status === 'in_progress');
  const { addToast } = useToast();

  const handleTakeCall = (callId?: string) => {
    addToast({
      type: 'success',
      title: 'Call Connected',
      message: callId ? `Connected to ${callId}` : 'Taking next call in queue...',
    });
  };

  const handleTransfer = (callId: string) => {
    addToast({
      type: 'info',
      title: 'Transfer Initiated',
      message: `Transferring ${callId} to available agent...`,
    });
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">Hotline</h1>
          <p className="mt-1 text-secondary-500">EAP call intake and management</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="md" asChild>
            <Link href="/dashboard/hotline/call-log">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Log Call
            </Link>
          </Button>
          <Button size="md" onClick={() => handleTakeCall()}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            Take Next Call
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {stats.map((stat) => {
          const colors = colorStyles[stat.color] ?? colorStyles.primary;
          return (
            <CardLink key={stat.label} href="/dashboard/hotline/call-log" padding="md">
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
                <div className={cn('p-3 rounded-xl transition-transform duration-200 group-hover:scale-110', colors?.icon)}>
                  {stat.icon}
                </div>
              </div>
            </CardLink>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Call Queue */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Call Queue
              <Badge variant="warning" size="sm">{waitingCalls.length} waiting</Badge>
            </CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Caller</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Wait Time</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {waitingCalls.map((call) => (
                <TableRow key={call.id} isClickable>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar name={call.caller} size="sm" />
                      <div>
                        <p className="font-medium text-secondary-900">{call.caller}</p>
                        <p className="text-xs text-secondary-500">{call.phone}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{call.reason}</TableCell>
                  <TableCell className="text-sm text-secondary-500">{call.account}</TableCell>
                  <TableCell>
                    <span className={cn(
                      'font-mono text-sm font-semibold',
                      parseInt(call.waitTime) > 5 ? 'text-danger-600' : 'text-secondary-700'
                    )}>
                      {call.waitTime}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={priorityColors[call.priority]} size="sm" dot>
                      {call.priority}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="outline" size="xs" onClick={() => handleTransfer(call.id)}>Transfer</Button>
                      <Button size="xs" onClick={() => handleTakeCall(call.id)}>Take Call</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        {/* Active Calls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Active Calls
              <Badge variant="info" size="sm">{activeCalls.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {activeCalls.map((call) => (
                <div key={call.id} className="px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200">
                  <div className="flex items-center gap-3 mb-2">
                    <Avatar name={call.caller} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-secondary-900 truncate">{call.caller}</p>
                      <p className="text-xs text-secondary-500">{call.reason}</p>
                    </div>
                    <Badge variant="info" size="sm">Active</Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-secondary-500">
                    <span>Agent: {call.agent}</span>
                    <span className="font-mono">{call.waitTime}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <CardLink href="/dashboard/cases/new" padding="md" className="flex flex-col items-center gap-3 hover:bg-primary-50/30">
              <div className="w-14 h-14 rounded-2xl border-2 border-success-200 bg-success-50 text-success-600 flex items-center justify-center transition-all duration-200 group-hover:scale-110">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-secondary-700 group-hover:text-secondary-900 transition-colors">Create Case</span>
            </CardLink>
            <CardLink href="/dashboard/scheduling" padding="md" className="flex flex-col items-center gap-3 hover:bg-primary-50/30">
              <div className="w-14 h-14 rounded-2xl border-2 border-info-200 bg-info-50 text-info-600 flex items-center justify-center transition-all duration-200 group-hover:scale-110">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-secondary-700 group-hover:text-secondary-900 transition-colors">Schedule</span>
            </CardLink>
            <CardLink href="/dashboard/providers" padding="md" className="flex flex-col items-center gap-3 hover:bg-primary-50/30">
              <div className="w-14 h-14 rounded-2xl border-2 border-violet-200 bg-violet-50 text-violet-600 flex items-center justify-center transition-all duration-200 group-hover:scale-110">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-secondary-700 group-hover:text-secondary-900 transition-colors">Find Provider</span>
            </CardLink>
            <CardLink href="/dashboard/employees" padding="md" className="flex flex-col items-center gap-3 hover:bg-primary-50/30">
              <div className="w-14 h-14 rounded-2xl border-2 border-warning-200 bg-warning-50 text-warning-600 flex items-center justify-center transition-all duration-200 group-hover:scale-110">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-secondary-700 group-hover:text-secondary-900 transition-colors">Search Employee</span>
            </CardLink>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
