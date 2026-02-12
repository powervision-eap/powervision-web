'use client';

import Link from 'next/link';
import { useState } from 'react';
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
  TextLink,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';

// Mock data
const stats = [
  {
    label: 'Total Active',
    value: 142,
    change: '+8%',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    color: 'primary',
  },
  {
    label: 'New Today',
    value: 12,
    change: '+3',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
      </svg>
    ),
    color: 'success',
  },
  {
    label: 'Critical',
    value: 3,
    change: '+1',
    changeType: 'negative' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
    color: 'danger',
  },
  {
    label: 'Pending Review',
    value: 18,
    change: '-2',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'info',
  },
];

const cases = [
  { id: 'CASE-2024-001', employee: 'Sarah Johnson', account: 'Acme Corp', type: 'Counseling', status: 'in_progress', priority: 'medium', provider: 'Dr. Emily Chen', created: '2024-01-28', updated: '2024-01-28' },
  { id: 'CASE-2024-002', employee: 'Michael Chen', account: 'Tech Solutions', type: 'Crisis Support', status: 'urgent', priority: 'critical', provider: 'Dr. James Wilson', created: '2024-01-28', updated: '2024-01-28' },
  { id: 'CASE-2024-003', employee: 'Emily Davis', account: 'Global Industries', type: 'Work-Life Balance', status: 'new', priority: 'low', provider: 'Unassigned', created: '2024-01-27', updated: '2024-01-27' },
  { id: 'CASE-2024-004', employee: 'Robert Wilson', account: 'StartUp Inc', type: 'Legal Consultation', status: 'scheduled', priority: 'medium', provider: 'Lisa Thompson, JD', created: '2024-01-27', updated: '2024-01-27' },
  { id: 'CASE-2024-005', employee: 'Amanda Brown', account: 'Acme Corp', type: 'Financial Wellness', status: 'completed', priority: 'low', provider: 'Mark Davis, CFP', created: '2024-01-26', updated: '2024-01-28' },
  { id: 'CASE-2024-006', employee: 'David Kim', account: 'Healthcare Plus', type: 'Stress Management', status: 'in_progress', priority: 'medium', provider: 'Dr. Sarah Lee', created: '2024-01-25', updated: '2024-01-28' },
  { id: 'CASE-2024-007', employee: 'Jennifer Martinez', account: 'Tech Solutions', type: 'Relationship Issues', status: 'scheduled', priority: 'medium', provider: 'Dr. Emily Chen', created: '2024-01-24', updated: '2024-01-27' },
];

const colorStyles: Record<string, { bg: string; text: string; icon: string }> = {
  primary: { bg: 'bg-primary-50', text: 'text-primary-600', icon: 'bg-primary-100 text-primary-600' },
  info: { bg: 'bg-info-50', text: 'text-info-600', icon: 'bg-info-100 text-info-600' },
  success: { bg: 'bg-success-50', text: 'text-success-600', icon: 'bg-success-100 text-success-600' },
  danger: { bg: 'bg-danger-50', text: 'text-danger-600', icon: 'bg-danger-100 text-danger-600' },
};

const statusColors: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'secondary'> = {
  new: 'success',
  in_progress: 'info',
  scheduled: 'warning',
  urgent: 'danger',
  completed: 'secondary',
};

const priorityColors: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'secondary'> = {
  low: 'secondary',
  medium: 'info',
  high: 'warning',
  critical: 'danger',
};

export default function CasesPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const { addToast } = useToast();

  const handleExport = () => {
    addToast({
      type: 'success',
      title: 'Export started',
      message: 'Cases data is being exported to CSV.',
    });
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">Cases</h1>
          <p className="mt-1 text-secondary-500">Manage and track all EAP cases</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="md" onClick={handleExport}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export
          </Button>
          <Button size="md" asChild>
            <Link href="/dashboard/cases/new">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Case
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {stats.map((stat) => {
          const colors = colorStyles[stat.color] ?? colorStyles.primary;
          return (
            <CardLink key={stat.label} href={`/dashboard/cases?status=${stat.label.toLowerCase().replace(' ', '_')}`} padding="md">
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

      {/* Filters */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search cases..."
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                }
              />
            </div>
            <div className="flex gap-3">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cases Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Cases</CardTitle>
          <span className="text-sm text-secondary-500">{cases.length} total</span>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Case ID</TableHead>
              <TableHead>Employee</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Provider</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cases.map((caseItem) => (
              <TableRow key={caseItem.id} isClickable>
                <TableCell>
                  <TextLink href={`/dashboard/cases/${caseItem.id}`} className="font-mono text-xs">
                    {caseItem.id}
                  </TextLink>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar name={caseItem.employee} size="sm" />
                    <div>
                      <p className="font-medium text-secondary-900">{caseItem.employee}</p>
                      <p className="text-xs text-secondary-500">{caseItem.account}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{caseItem.type}</TableCell>
                <TableCell>
                  <span className={caseItem.provider === 'Unassigned' ? 'text-secondary-400 italic' : ''}>
                    {caseItem.provider}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant={statusColors[caseItem.status]} size="sm">
                    {caseItem.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={priorityColors[caseItem.priority]} size="sm" dot>
                    {caseItem.priority}
                  </Badge>
                </TableCell>
                <TableCell className="text-secondary-500 text-sm">{caseItem.updated}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon-sm" asChild>
                    <Link href={`/dashboard/cases/${caseItem.id}`}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                      </svg>
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
