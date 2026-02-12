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
  Avatar,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';

const users = [
  {
    id: 'USR-001',
    name: 'John Doe',
    email: 'john.doe@powervision.com',
    role: 'Admin',
    department: 'IT',
    status: 'active',
    lastLogin: 'Jan 29, 2025 3:45 PM',
    createdAt: 'Jan 1, 2024',
  },
  {
    id: 'USR-002',
    name: 'Dr. Sarah Smith',
    email: 'sarah.smith@powervision.com',
    role: 'Provider',
    department: 'Clinical',
    status: 'active',
    lastLogin: 'Jan 29, 2025 2:30 PM',
    createdAt: 'Mar 15, 2024',
  },
  {
    id: 'USR-003',
    name: 'Mike Johnson',
    email: 'mike.johnson@powervision.com',
    role: 'Coordinator',
    department: 'Operations',
    status: 'active',
    lastLogin: 'Jan 29, 2025 10:15 AM',
    createdAt: 'Jun 20, 2024',
  },
  {
    id: 'USR-004',
    name: 'Emily Williams',
    email: 'emily.williams@powervision.com',
    role: 'Provider',
    department: 'Clinical',
    status: 'active',
    lastLogin: 'Jan 28, 2025 4:00 PM',
    createdAt: 'Aug 10, 2024',
  },
  {
    id: 'USR-005',
    name: 'Robert Chen',
    email: 'robert.chen@powervision.com',
    role: 'Manager',
    department: 'Operations',
    status: 'inactive',
    lastLogin: 'Dec 15, 2024 9:00 AM',
    createdAt: 'Feb 1, 2024',
  },
  {
    id: 'USR-006',
    name: 'Lisa Anderson',
    email: 'lisa.anderson@powervision.com',
    role: 'Hotline',
    department: 'Support',
    status: 'active',
    lastLogin: 'Jan 29, 2025 1:20 PM',
    createdAt: 'Sep 5, 2024',
  },
];

const roleConfig: Record<string, { variant: 'default' | 'success' | 'warning' | 'info' | 'danger' | 'secondary' }> = {
  Admin: { variant: 'danger' },
  Provider: { variant: 'success' },
  Coordinator: { variant: 'info' },
  Manager: { variant: 'warning' },
  Hotline: { variant: 'default' },
};

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  inactive: { label: 'Inactive', variant: 'secondary' as const },
  suspended: { label: 'Suspended', variant: 'danger' as const },
};

export default function UsersPage() {
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { addToast } = useToast();

  const handleEditUser = (userName: string) => {
    addToast({
      type: 'info',
      title: 'Edit user',
      message: `Opening edit form for ${userName}...`,
    });
  };

  const handleToggleStatus = (userName: string, currentStatus: string) => {
    const action = currentStatus === 'active' ? 'deactivated' : 'activated';
    addToast({
      type: 'success',
      title: `User ${action}`,
      message: `${userName} has been ${action}.`,
    });
  };

  const filteredUsers = users.filter(user => {
    const matchesFilter = filter === 'all' || user.status === filter;
    const matchesSearch = searchTerm === '' ||
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Manage staff accounts and permissions"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Users' },
        ]}
        actions={
          <Button asChild>
            <Link href="/dashboard/users/invite">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              Invite User
            </Link>
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Users</p>
          <p className="text-2xl font-bold text-secondary-900">{users.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active</p>
          <p className="text-2xl font-bold text-success-600">{users.filter(u => u.status === 'active').length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Providers</p>
          <p className="text-2xl font-bold text-primary-600">{users.filter(u => u.role === 'Provider').length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Admins</p>
          <p className="text-2xl font-bold text-danger-600">{users.filter(u => u.role === 'Admin').length}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
              />
            </div>
            <div className="flex gap-2">
              {['all', 'active', 'inactive'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    filter === f
                      ? 'bg-primary-600 text-white'
                      : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Users ({filteredUsers.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Department</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Last Login</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {filteredUsers.map(user => {
                const role = roleConfig[user.role] || { variant: 'secondary' as const };
                const status = statusConfig[user.status as keyof typeof statusConfig];
                return (
                  <tr key={user.id} className="hover:bg-secondary-50/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={user.name} size="md" />
                        <div>
                          <p className="font-medium text-secondary-900">{user.name}</p>
                          <p className="text-sm text-secondary-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={role.variant}>{user.role}</Badge>
                    </td>
                    <td className="px-6 py-4 text-secondary-600">{user.department}</td>
                    <td className="px-6 py-4">
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-secondary-500">{user.lastLogin}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditUser(user.name)}>Edit</Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className={user.status === 'active' ? 'text-danger-600' : 'text-success-600'}
                          onClick={() => handleToggleStatus(user.name, user.status)}
                        >
                          {user.status === 'active' ? 'Deactivate' : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
