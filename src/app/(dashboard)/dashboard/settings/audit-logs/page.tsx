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
import { useToast } from '@/stores/ui-store';

const auditLogs = [
  {
    id: 'LOG-001',
    timestamp: 'Jan 29, 2025 3:45:23 PM',
    user: 'admin@powervision.com',
    action: 'UPDATE',
    resource: 'Case',
    resourceId: 'CASE-045',
    details: 'Status changed from "open" to "in_progress"',
    ipAddress: '192.168.1.100',
  },
  {
    id: 'LOG-002',
    timestamp: 'Jan 29, 2025 3:42:15 PM',
    user: 'sarah.smith@powervision.com',
    action: 'CREATE',
    resource: 'Session',
    resourceId: 'SESS-789',
    details: 'New counseling session created',
    ipAddress: '192.168.1.105',
  },
  {
    id: 'LOG-003',
    timestamp: 'Jan 29, 2025 3:38:42 PM',
    user: 'admin@powervision.com',
    action: 'DELETE',
    resource: 'Employee',
    resourceId: 'EMP-234',
    details: 'Employee record archived',
    ipAddress: '192.168.1.100',
  },
  {
    id: 'LOG-004',
    timestamp: 'Jan 29, 2025 3:35:10 PM',
    user: 'mike.johnson@powervision.com',
    action: 'VIEW',
    resource: 'Report',
    resourceId: 'RPT-2025-0129',
    details: 'Viewed utilization report for Acme Corporation',
    ipAddress: '192.168.1.110',
  },
  {
    id: 'LOG-005',
    timestamp: 'Jan 29, 2025 3:30:55 PM',
    user: 'system',
    action: 'LOGIN',
    resource: 'Auth',
    resourceId: 'AUTH-567',
    details: 'User sarah.smith@powervision.com logged in',
    ipAddress: '192.168.1.105',
  },
  {
    id: 'LOG-006',
    timestamp: 'Jan 29, 2025 3:28:30 PM',
    user: 'hr@acme.com',
    action: 'EXPORT',
    resource: 'Report',
    resourceId: 'RPT-2025-0128',
    details: 'Exported employee utilization data',
    ipAddress: '203.45.67.89',
  },
  {
    id: 'LOG-007',
    timestamp: 'Jan 29, 2025 3:25:12 PM',
    user: 'admin@powervision.com',
    action: 'UPDATE',
    resource: 'Settings',
    resourceId: 'SET-001',
    details: 'Updated email notification settings',
    ipAddress: '192.168.1.100',
  },
];

const actionConfig = {
  CREATE: { label: 'Create', variant: 'success' as const },
  UPDATE: { label: 'Update', variant: 'info' as const },
  DELETE: { label: 'Delete', variant: 'danger' as const },
  VIEW: { label: 'View', variant: 'secondary' as const },
  LOGIN: { label: 'Login', variant: 'default' as const },
  LOGOUT: { label: 'Logout', variant: 'secondary' as const },
  EXPORT: { label: 'Export', variant: 'warning' as const },
};

export default function AuditLogsPage() {
  const [actionFilter, setActionFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { addToast } = useToast();

  const handleExport = () => {
    addToast({
      type: 'success',
      title: 'Export started',
      message: 'Audit logs are being exported to CSV.',
    });
  };

  const handleNextPage = () => {
    addToast({
      type: 'info',
      title: 'Loading',
      message: 'Loading next page of results...',
    });
  };

  const filteredLogs = auditLogs.filter(log => {
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    const matchesSearch = searchTerm === '' ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.resource.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesAction && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="System activity and security audit trail"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Audit Logs' },
        ]}
        actions={
          <Button variant="outline" onClick={handleExport}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export Logs
          </Button>
        }
      />

      {/* Filters */}
      <Card>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-secondary-700 mb-2">Search</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by user, resource, or details..."
                className="w-full px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Action</label>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
              >
                <option value="all">All Actions</option>
                <option value="CREATE">Create</option>
                <option value="UPDATE">Update</option>
                <option value="DELETE">Delete</option>
                <option value="VIEW">View</option>
                <option value="LOGIN">Login</option>
                <option value="EXPORT">Export</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Date Range</label>
              <select className="px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Log ({filteredLogs.length} entries)</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Timestamp</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Action</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Resource</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Details</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {filteredLogs.map(log => {
                const action = actionConfig[log.action as keyof typeof actionConfig];
                return (
                  <tr key={log.id} className="hover:bg-secondary-50/50">
                    <td className="px-4 py-3 text-sm text-secondary-600 whitespace-nowrap">{log.timestamp}</td>
                    <td className="px-4 py-3 text-sm font-medium text-secondary-900">{log.user}</td>
                    <td className="px-4 py-3">
                      <Badge variant={action.variant}>{action.label}</Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-secondary-600">
                      <span className="font-medium">{log.resource}</span>
                      <span className="text-secondary-400 ml-1">({log.resourceId})</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-secondary-600 max-w-xs truncate">{log.details}</td>
                    <td className="px-4 py-3 text-sm font-mono text-secondary-500">{log.ipAddress}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-secondary-500">Showing 1-7 of 1,245 entries</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled>Previous</Button>
          <Button variant="outline" size="sm" onClick={handleNextPage}>Next</Button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-start">
        <Button variant="outline" asChild>
          <Link href="/dashboard/settings">Back to Settings</Link>
        </Button>
      </div>
    </div>
  );
}
