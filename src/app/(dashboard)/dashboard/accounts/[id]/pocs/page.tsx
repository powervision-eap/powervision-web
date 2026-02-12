'use client';

import { useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Input,
} from '@/components/ui';

const pocs = [
  {
    id: 'poc-1',
    name: 'Jane Smith',
    title: 'HR Director',
    email: 'jane.smith@acme.com',
    phone: '(555) 123-4567',
    role: 'primary',
    permissions: ['view_reports', 'manage_employees', 'view_utilization'],
    lastLogin: 'Jan 28, 2024',
    status: 'active',
  },
  {
    id: 'poc-2',
    name: 'Mike Johnson',
    title: 'HR Manager',
    email: 'mike.johnson@acme.com',
    phone: '(555) 234-5678',
    role: 'secondary',
    permissions: ['view_reports', 'view_utilization'],
    lastLogin: 'Jan 25, 2024',
    status: 'active',
  },
  {
    id: 'poc-3',
    name: 'Sarah Davis',
    title: 'Benefits Coordinator',
    email: 'sarah.davis@acme.com',
    phone: '(555) 345-6789',
    role: 'viewer',
    permissions: ['view_reports'],
    lastLogin: 'Jan 15, 2024',
    status: 'pending',
  },
];

const roleConfig = {
  primary: { label: 'Primary', variant: 'success' as const },
  secondary: { label: 'Secondary', variant: 'info' as const },
  viewer: { label: 'Viewer', variant: 'secondary' as const },
};

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  pending: { label: 'Pending', variant: 'warning' as const },
  inactive: { label: 'Inactive', variant: 'secondary' as const },
};

export default function AccountPOCsPage() {
  const [showAddPOC, setShowAddPOC] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Points of Contact"
        description="Manage HR contacts for Acme Corporation"
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: 'Acme Corporation', href: '/dashboard/accounts/acc-1' },
          { label: 'POCs' },
        ]}
        actions={
          <Button size="sm" onClick={() => setShowAddPOC(!showAddPOC)}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add POC
          </Button>
        }
      />

      {showAddPOC && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Point of Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Full Name" placeholder="Jane Smith" required />
              <Input label="Job Title" placeholder="HR Director" />
              <Input label="Email" type="email" placeholder="jane@company.com" required />
              <Input label="Phone" type="tel" placeholder="(555) 123-4567" />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Role</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="primary">Primary Contact</option>
                  <option value="secondary">Secondary Contact</option>
                  <option value="viewer">Viewer Only</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Permissions</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-primary-600 rounded" />
                    <span className="text-sm text-secondary-700">View Reports</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" className="w-4 h-4 text-primary-600 rounded" />
                    <span className="text-sm text-secondary-700">Manage Employees</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-primary-600 rounded" />
                    <span className="text-sm text-secondary-700">View Utilization</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setShowAddPOC(false)}>Cancel</Button>
              <Button>Send Invitation</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Current Contacts ({pocs.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {pocs.map(poc => {
              const role = roleConfig[poc.role as keyof typeof roleConfig];
              const status = statusConfig[poc.status as keyof typeof statusConfig];
              return (
                <div key={poc.id} className="p-6 hover:bg-secondary-50/50 transition-all duration-200">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-lg">
                        {poc.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-secondary-900">{poc.name}</h3>
                          <Badge variant={role.variant}>{role.label}</Badge>
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </div>
                        <p className="text-sm text-secondary-500">{poc.title}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-secondary-600">
                          <span>{poc.email}</span>
                          <span>{poc.phone}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </Button>
                      <Button variant="ghost" size="icon-sm">
                        <svg className="w-4 h-4 text-danger-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </Button>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-secondary-100">
                    <p className="text-xs text-secondary-500 mb-2">Permissions</p>
                    <div className="flex flex-wrap gap-2">
                      {poc.permissions.map(perm => (
                        <Badge key={perm} variant="secondary" size="sm">
                          {perm.replace('_', ' ')}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-xs text-secondary-400 mt-3">Last login: {poc.lastLogin}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
