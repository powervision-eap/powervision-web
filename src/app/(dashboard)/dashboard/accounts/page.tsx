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
  TextLink,
  Input,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';

// Mock data
const stats = [
  {
    label: 'Total Accounts',
    value: 48,
    change: '+3',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    color: 'primary',
  },
  {
    label: 'Active Contracts',
    value: 45,
    change: '+2',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'success',
  },
  {
    label: 'Employees Covered',
    value: '12.4K',
    change: '+850',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    color: 'info',
  },
  {
    label: 'Utilization Rate',
    value: '7.8%',
    change: '+0.4%',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    color: 'warning',
  },
];

const accounts = [
  { id: 'ACC-001', name: 'Acme Corporation', contractType: 'Enterprise', employees: 2500, status: 'active', utilization: '8.2%', renewalDate: '2025-06-15', activeCases: 12 },
  { id: 'ACC-002', name: 'Tech Solutions Inc', contractType: 'Enterprise', employees: 1800, status: 'active', utilization: '9.1%', renewalDate: '2025-03-01', activeCases: 8 },
  { id: 'ACC-003', name: 'Global Industries', contractType: 'Standard', employees: 850, status: 'active', utilization: '6.5%', renewalDate: '2025-08-20', activeCases: 5 },
  { id: 'ACC-004', name: 'StartUp Inc', contractType: 'Small Business', employees: 125, status: 'pending', utilization: '4.0%', renewalDate: '2025-01-30', activeCases: 2 },
  { id: 'ACC-005', name: 'Healthcare Plus', contractType: 'Enterprise', employees: 3200, status: 'active', utilization: '11.2%', renewalDate: '2025-09-10', activeCases: 18 },
  { id: 'ACC-006', name: 'Manufacturing Corp', contractType: 'Standard', employees: 650, status: 'active', utilization: '7.8%', renewalDate: '2025-04-15', activeCases: 4 },
  { id: 'ACC-007', name: 'Retail Group LLC', contractType: 'Enterprise', employees: 4500, status: 'active', utilization: '5.2%', renewalDate: '2025-11-30', activeCases: 15 },
  { id: 'ACC-008', name: 'Finance Partners', contractType: 'Standard', employees: 420, status: 'expiring', utilization: '8.9%', renewalDate: '2024-02-15', activeCases: 3 },
];

const colorStyles: Record<string, { bg: string; text: string; icon: string }> = {
  primary: { bg: 'bg-primary-50', text: 'text-primary-600', icon: 'bg-primary-100 text-primary-600' },
  info: { bg: 'bg-info-50', text: 'text-info-600', icon: 'bg-info-100 text-info-600' },
  success: { bg: 'bg-success-50', text: 'text-success-600', icon: 'bg-success-100 text-success-600' },
  warning: { bg: 'bg-warning-50', text: 'text-warning-600', icon: 'bg-warning-100 text-warning-600' },
};

const statusColors: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'secondary'> = {
  active: 'success',
  pending: 'warning',
  expiring: 'danger',
  inactive: 'secondary',
};

const contractColors: Record<string, 'info' | 'warning' | 'secondary'> = {
  Enterprise: 'info',
  Standard: 'secondary',
  'Small Business': 'warning',
};

export default function AccountsPage() {
  const { addToast } = useToast();

  const handleExport = () => {
    addToast({
      type: 'success',
      title: 'Export started',
      message: 'Accounts data is being exported to CSV.',
    });
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">Accounts</h1>
          <p className="mt-1 text-secondary-500">Manage company accounts and contracts</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="md" onClick={handleExport}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export
          </Button>
          <Button size="md" asChild>
            <Link href="/dashboard/accounts/new">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Account
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {stats.map((stat) => {
          const colors = colorStyles[stat.color] ?? colorStyles.primary;
          return (
            <CardLink key={stat.label} href="/dashboard/accounts" padding="md">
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

      {/* Search */}
      <Card>
        <CardContent className="py-4">
          <div className="flex-1">
            <Input
              placeholder="Search accounts..."
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Accounts Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Accounts</CardTitle>
          <span className="text-sm text-secondary-500">{accounts.length} accounts</span>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Contract Type</TableHead>
              <TableHead>Employees</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Utilization</TableHead>
              <TableHead>Active Cases</TableHead>
              <TableHead>Renewal Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {accounts.map((account) => (
              <TableRow key={account.id} isClickable>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar name={account.name} size="sm" />
                    <TextLink href={`/dashboard/accounts/${account.id}`} className="font-medium">
                      {account.name}
                    </TextLink>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={contractColors[account.contractType]} size="sm">
                    {account.contractType}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">{account.employees.toLocaleString()}</TableCell>
                <TableCell>
                  <Badge variant={statusColors[account.status]} size="sm" dot>
                    {account.status}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">{account.utilization}</TableCell>
                <TableCell>
                  {account.activeCases > 0 ? (
                    <TextLink href={`/dashboard/cases?account=${account.id}`}>
                      {account.activeCases}
                    </TextLink>
                  ) : (
                    <span className="text-secondary-400">0</span>
                  )}
                </TableCell>
                <TableCell className={cn(
                  'text-sm',
                  account.status === 'expiring' ? 'text-danger-600 font-semibold' : 'text-secondary-500'
                )}>
                  {account.renewalDate}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="outline" size="xs" asChild>
                      <Link href={`/dashboard/accounts/${account.id}/contracts`}>View Contract</Link>
                    </Button>
                    <Button variant="ghost" size="icon-sm" asChild>
                      <Link href={`/dashboard/accounts/${account.id}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                        </svg>
                      </Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
