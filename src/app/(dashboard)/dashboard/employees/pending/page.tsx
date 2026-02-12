'use client';

import { useState, useEffect } from 'react';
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
import { employeesService, Employee } from '@/lib/services';
import { getErrorMessage, PaginatedResponse } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function PendingEmployeesPage() {
  const { addToast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginatedResponse<Employee>['meta'] | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await employeesService.getPending({ page, limit: 20 });
        setEmployees(response.data.data);
        setMeta(response.data.meta);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [page]);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === employees.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(employees.map(e => e.id));
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await employeesService.approve(id);
      setEmployees(prev => prev.filter(e => e.id !== id));
      setSelectedIds(prev => prev.filter(i => i !== id));
      addToast({
        type: 'success',
        title: 'Employee approved',
        message: 'The employee registration has been approved.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        message: getErrorMessage(err),
      });
    }
  };

  const handleReject = async (id: string) => {
    try {
      await employeesService.update(id, { approvalStatus: 'rejected' });
      setEmployees(prev => prev.filter(e => e.id !== id));
      setSelectedIds(prev => prev.filter(i => i !== id));
      addToast({
        type: 'success',
        title: 'Employee rejected',
        message: 'The employee registration has been rejected.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        message: getErrorMessage(err),
      });
    }
  };

  const handleBulkApprove = async () => {
    for (const id of selectedIds) {
      await handleApprove(id);
    }
    setSelectedIds([]);
  };

  const handleBulkReject = async () => {
    for (const id of selectedIds) {
      await handleReject(id);
    }
    setSelectedIds([]);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-secondary-200 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 bg-secondary-100 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-96 bg-secondary-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-danger-600 mb-4">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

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
          <p className="text-2xl font-bold text-warning-600">{meta?.total ?? employees.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Current Page</p>
          <p className="text-2xl font-bold text-success-600">{page}/{meta?.totalPages ?? 1}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Selected</p>
          <p className="text-2xl font-bold text-danger-600">{selectedIds.length}</p>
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
              <Button variant="danger" size="sm" onClick={handleBulkReject}>
                Reject Selected
              </Button>
              <Button size="sm" onClick={handleBulkApprove}>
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
            <CardTitle>Pending Registrations ({meta?.total ?? employees.length})</CardTitle>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={employees.length > 0 && selectedIds.length === employees.length}
                onChange={toggleSelectAll}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
              <span className="text-sm text-secondary-600">Select All</span>
            </label>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {employees.length > 0 ? employees.map(employee => (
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
                            {employee.firstName} {employee.lastName}
                          </TextLink>
                          <Badge variant="warning">Pending</Badge>
                        </div>
                        <p className="text-sm text-secondary-500 mt-1">{employee.email}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-secondary-600">
                          <span>{employee.department || 'N/A'}</span>
                          <span>{employee.location || 'N/A'}</span>
                          <span className="font-mono">{employee.employeeCode}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-danger-600 border-danger-200 hover:bg-danger-50"
                          onClick={() => handleReject(employee.id)}
                        >
                          Reject
                        </Button>
                        <Button size="sm" onClick={() => handleApprove(employee.id)}>Approve</Button>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-secondary-100 flex items-center justify-between text-sm">
                      <div>
                        <span className="text-secondary-500">Department: </span>
                        <span className="text-secondary-700">{employee.department || 'N/A'}</span>
                      </div>
                      <div className="text-secondary-400">
                        Submitted on {new Date(employee.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <p className="px-6 py-8 text-secondary-500 text-center">No pending employee registrations found.</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-secondary-500">
            Showing {((page - 1) * meta.limit) + 1} to {Math.min(page * meta.limit, meta.total)} of {meta.total}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={!meta.hasPrev} onClick={() => setPage(p => p - 1)}>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={!meta.hasNext} onClick={() => setPage(p => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
