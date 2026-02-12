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
  TextLink,
} from '@/components/ui';

const employeeData = {
  id: 'emp-pending-1',
  employeeId: 'EMP-005001',
  firstName: 'Robert',
  lastName: 'Chen',
  email: 'robert.chen@acme.com',
  phone: '(555) 123-4567',
  dateOfBirth: 'May 15, 1990',
  gender: 'Male',
  account: {
    id: 'acc-1',
    name: 'Acme Corporation',
  },
  department: 'Marketing',
  jobTitle: 'Marketing Manager',
  hireDate: 'Jan 15, 2024',
  workLocation: 'New York, NY',
  submittedAt: 'Jan 28, 2024 9:30 AM',
  submittedBy: {
    name: 'Jane Smith',
    role: 'HR Director',
    email: 'jane.smith@acme.com',
  },
  reason: 'New hire - January 2024 cohort',
  notes: 'Part of the new marketing expansion team. Eligible for enhanced EAP plan per contract amendment dated Jan 1, 2024.',
};

export default function ApproveEmployeePage() {
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);

  const handleApprove = async () => {
    setIsApproving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsApproving(false);
    // Would redirect to pending list
  };

  const handleReject = async () => {
    setIsRejecting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsRejecting(false);
    // Would redirect to pending list
  };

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
      <Card className="bg-warning-50 border-warning-200">
        <CardContent className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-medium text-warning-900">Pending Review</p>
              <p className="text-sm text-warning-700">
                Submitted by {employeeData.submittedBy.name} ({employeeData.submittedBy.role}) on {employeeData.submittedAt}
              </p>
            </div>
          </div>
          <Badge variant="warning">Awaiting Approval</Badge>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-secondary-500">Full Name</p>
                <p className="font-medium text-secondary-900">{employeeData.firstName} {employeeData.lastName}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Email</p>
                <p className="text-secondary-900">{employeeData.email}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Phone</p>
                <p className="text-secondary-900">{employeeData.phone}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Date of Birth</p>
                <p className="text-secondary-900">{employeeData.dateOfBirth}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Gender</p>
                <p className="text-secondary-900">{employeeData.gender}</p>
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
                <p className="text-sm text-secondary-500">Employee ID</p>
                <p className="font-mono font-medium text-secondary-900">{employeeData.employeeId}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Account</p>
                <TextLink href={`/dashboard/accounts/${employeeData.account.id}`}>
                  {employeeData.account.name}
                </TextLink>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Department</p>
                <p className="text-secondary-900">{employeeData.department}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Job Title</p>
                <p className="text-secondary-900">{employeeData.jobTitle}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Hire Date</p>
                <p className="text-secondary-900">{employeeData.hireDate}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Work Location</p>
                <p className="text-secondary-900">{employeeData.workLocation}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submission Details */}
        <Card>
          <CardHeader>
            <CardTitle>Submission Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-secondary-500">Registration Reason</p>
                <p className="text-secondary-900">{employeeData.reason}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Submitted By</p>
                <p className="text-secondary-900">{employeeData.submittedBy.name}</p>
                <p className="text-sm text-secondary-500">{employeeData.submittedBy.role}</p>
              </div>
              <div>
                <p className="text-sm text-secondary-500">Notes</p>
                <p className="text-secondary-700 bg-secondary-50 rounded-xl p-3 text-sm">
                  {employeeData.notes}
                </p>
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
              className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-danger-500 focus:ring-4 focus:ring-danger-500/20 focus:outline-none transition-all duration-200 resize-none"
              rows={3}
              placeholder="Please provide a reason for rejection..."
            />
            <div className="flex justify-end gap-3 mt-4">
              <Button variant="outline" onClick={() => setShowRejectForm(false)}>Cancel</Button>
              <Button variant="danger" onClick={handleReject} disabled={!rejectionReason || isRejecting}>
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
                className="text-danger-600 border-danger-200 hover:bg-danger-50"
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
