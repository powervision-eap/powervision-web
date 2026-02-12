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
  TextLink,
} from '@/components/ui';

const pendingEmployees = [
  {
    id: 'emp-pending-1',
    employeeId: 'EMP-005001',
    name: 'Robert Chen',
    email: 'robert.chen@acme.com',
    account: 'Acme Corporation',
    department: 'Marketing',
    submittedAt: 'Jan 28, 2024',
    submittedBy: 'Jane Smith (HR)',
    reason: 'New hire',
  },
  {
    id: 'emp-pending-2',
    employeeId: 'EMP-005002',
    name: 'Maria Garcia',
    email: 'maria.garcia@globex.com',
    account: 'Globex Industries',
    department: 'Sales',
    submittedAt: 'Jan 28, 2024',
    submittedBy: 'Mike Johnson (HR)',
    reason: 'Transfer from subsidiary',
  },
  {
    id: 'emp-pending-3',
    employeeId: 'EMP-005003',
    name: 'James Wilson',
    email: 'james.wilson@initech.com',
    account: 'Initech',
    department: 'Engineering',
    submittedAt: 'Jan 27, 2024',
    submittedBy: 'Sarah Davis (HR)',
    reason: 'New hire',
  },
  {
    id: 'emp-pending-4',
    employeeId: 'EMP-005004',
    name: 'Emily Brown',
    email: 'emily.brown@acme.com',
    account: 'Acme Corporation',
    department: 'Finance',
    submittedAt: 'Jan 27, 2024',
    submittedBy: 'Jane Smith (HR)',
    reason: 'Rehire',
  },
];

export default function PendingEmployeesPage() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === pendingEmployees.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(pendingEmployees.map(e => e.id));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pending Approvals"
        description="Review and approve employee registrations"
        breadcrumbs={[
          { label: 'Employees', href: '/dashboard/employees' },
          { label: 'Pending Approvals' },
        ]}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Pending Approval</p>
          <p className="text-2xl font-bold text-warning-600">{pendingEmployees.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Approved Today</p>
          <p className="text-2xl font-bold text-success-600">12</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Rejected Today</p>
          <p className="text-2xl font-bold text-danger-600">2</p>
        </Card>
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <Card>
          <CardContent className="flex items-center justify-between">
            <p className="text-secondary-700">
              <span className="font-medium">{selectedIds.length}</span> employee(s) selected
            </p>
            <div className="flex gap-3">
              <Button variant="outline" size="sm" onClick={() => setSelectedIds([])}>
                Clear Selection
              </Button>
              <Button variant="danger" size="sm">
                Reject Selected
              </Button>
              <Button size="sm">
                Approve Selected
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pending List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Pending Registrations ({pendingEmployees.length})</CardTitle>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedIds.length === pendingEmployees.length}
                onChange={toggleSelectAll}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
              <span className="text-sm text-secondary-600">Select All</span>
            </label>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {pendingEmployees.map(employee => (
              <div key={employee.id} className="p-6 hover:bg-secondary-50/50 transition-all duration-200">
                <div className="flex items-start gap-4">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(employee.id)}
                    onChange={() => toggleSelect(employee.id)}
                    className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500 mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <TextLink href={`/dashboard/employees/${employee.id}/approve`} className="font-medium">
                            {employee.name}
                          </TextLink>
                          <Badge variant="warning">Pending</Badge>
                        </div>
                        <p className="text-sm text-secondary-500 mt-1">{employee.email}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-secondary-600">
                          <span>{employee.account}</span>
                          <span>{employee.department}</span>
                          <span className="font-mono">{employee.employeeId}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="text-danger-600 border-danger-200 hover:bg-danger-50">
                          Reject
                        </Button>
                        <Button size="sm">Approve</Button>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-secondary-100 flex items-center justify-between text-sm">
                      <div>
                        <span className="text-secondary-500">Reason: </span>
                        <span className="text-secondary-700">{employee.reason}</span>
                      </div>
                      <div className="text-secondary-400">
                        Submitted by {employee.submittedBy} on {employee.submittedAt}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
