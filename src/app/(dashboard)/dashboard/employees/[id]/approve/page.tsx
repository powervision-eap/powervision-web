'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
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
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function ApproveEmployeePage() {
  const params = useParams();
  const router = useRouter();
  const { addToast } = useToast();
  const employeeId = params.id as string;

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await employeesService.getById(employeeId);
        if (!cancelled) {
          setEmployee(response.data.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [employeeId]);

  const handleApprove = async () => {
    setIsApproving(true);
    try {
      await employeesService.approve(employeeId);
      addToast({
        type: 'success',
        title: 'Employee approved',
        message: 'The employee registration has been approved.',
      });
      router.push('/dashboard/employees/pending');
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        message: getErrorMessage(err),
      });
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    setIsRejecting(true);
    try {
      await employeesService.update(employeeId, { approvalStatus: 'rejected' });
      addToast({
        type: 'success',
        title: 'Employee rejected',
        message: 'The employee registration has been rejected.',
      });
      router.push('/dashboard/employees/pending');
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        message: getErrorMessage(err),
      });
    } finally {
      setIsRejecting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-24 animate-pulse rounded-2xl bg-secondary-100" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-secondary-100" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error || 'Employee not found'}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Review Employee Registration"
        description="Approve or reject this employee registration request"
        breadcrumbs={[
          { label: 'Employees', href: '/dashboard/employees' },
          { label: 'Pending Approvals', href: '/dashboard/employees/pending' },
          { label: 'Review' },
        ]}
      />

      {/* Status Banner */}
      <Card className="border-warning-200 bg-warning-50">
        <CardContent className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg
              className="h-6 w-6 text-warning-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="text-warning-900 font-medium">Pending Review</p>
              <p className="text-sm text-warning-700">
                Submitted on {new Date(employee.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <Badge variant="warning">Awaiting Approval</Badge>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-secondary-500">Full Name</p>
                <p className="font-medium text-secondary-900">
                  {employee.firstName} {employee.lastName}
                </p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Email</p>
                <p className="text-secondary-900">{employee.email}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Phone</p>
                <p className="text-secondary-900">{employee.phone || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Date of Birth</p>
                <p className="text-secondary-900">
                  {employee.dateOfBirth
                    ? new Date(employee.dateOfBirth).toLocaleDateString()
                    : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Gender</p>
                <p className="text-secondary-900">{employee.gender || 'N/A'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Employment Information */}
        <Card>
          <CardHeader>
            <CardTitle>Employment Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-secondary-500">Employee Code</p>
                <p className="font-mono font-medium text-secondary-900">{employee.employeeCode}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Account</p>
                <TextLink href={`/dashboard/accounts/${employee.accountId}`}>
                  Account: {employee.accountId}
                </TextLink>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Department</p>
                <p className="text-secondary-900">{employee.department || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Designation</p>
                <p className="text-secondary-900">{employee.designation || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Location</p>
                <p className="text-secondary-900">{employee.location || 'N/A'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Status Details */}
        <Card>
          <CardHeader>
            <CardTitle>Status Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-secondary-500">Current Status</p>
                <Badge variant="warning">{employee.status}</Badge>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Approval Status</p>
                <Badge variant="warning">{employee.approvalStatus}</Badge>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Created</p>
                <p className="text-secondary-900">
                  {new Date(employee.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Civil Status</p>
                <p className="text-secondary-900">{employee.civilStatus || 'N/A'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rejection Form */}
      {showRejectForm && (
        <Card className="border-danger-200">
          <CardHeader className="border-danger-100">
            <CardTitle className="text-danger-600">Rejection Reason</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-danger-500 focus:outline-none focus:ring-4 focus:ring-danger-500/20"
              rows={3}
              placeholder="Please provide a reason for rejection..."
            />
            <div className="mt-4 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowRejectForm(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleReject}
                disabled={!rejectionReason || isRejecting}
              >
                {isRejecting ? 'Rejecting...' : 'Confirm Rejection'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      {!showRejectForm && (
        <Card>
          <CardContent className="flex items-center justify-between">
            <Button variant="outline" asChild>
              <Link href="/dashboard/employees/pending">Back to List</Link>
            </Button>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="border-danger-200 text-danger-600 hover:bg-danger-50"
                onClick={() => setShowRejectForm(true)}
              >
                Reject
              </Button>
              <Button onClick={handleApprove} disabled={isApproving}>
                {isApproving ? 'Approving...' : 'Approve Registration'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
