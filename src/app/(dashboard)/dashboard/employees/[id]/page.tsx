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
import { cn } from '@/lib/cn';

// Mock employee data
const employeeData = {
  id: 'EMP-001234',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@acme.com',
  phone: '(555) 123-4567',
  dateOfBirth: 'March 15, 1985',
  gender: 'Male',
  account: {
    id: 'acc-1',
    name: 'Acme Corporation',
  },
  department: 'Engineering',
  jobTitle: 'Senior Software Engineer',
  hireDate: 'June 1, 2020',
  workLocation: 'New York, NY',
  eligibility: {
    status: 'eligible',
    coverageStart: 'June 1, 2020',
    sessionsAvailable: 12,
    sessionsUsed: 5,
    planType: 'Enhanced - 12 Sessions',
  },
  emergencyContact: {
    name: 'Jane Doe',
    relationship: 'Spouse',
    phone: '(555) 987-6543',
    email: 'jane.doe@email.com',
  },
  cases: [
    { id: 'CASE-001', type: 'Counseling', status: 'active', provider: 'Dr. Sarah Smith', createdAt: 'Jan 15, 2024' },
    { id: 'CASE-089', type: 'Financial Guidance', status: 'closed', provider: 'John Financial', createdAt: 'Aug 10, 2023' },
  ],
  sessions: [
    { id: 1, date: 'Jan 26, 2024', type: 'Counseling', provider: 'Dr. Sarah Smith', status: 'completed' },
    { id: 2, date: 'Jan 22, 2024', type: 'Counseling', provider: 'Dr. Sarah Smith', status: 'completed' },
    { id: 3, date: 'Jan 18, 2024', type: 'Counseling', provider: 'Dr. Sarah Smith', status: 'completed' },
    { id: 4, date: 'Aug 15, 2023', type: 'Financial', provider: 'John Financial', status: 'completed' },
    { id: 5, date: 'Aug 12, 2023', type: 'Financial', provider: 'John Financial', status: 'completed' },
  ],
};

const eligibilityConfig = {
  eligible: { label: 'Eligible', variant: 'success' as const },
  pending: { label: 'Pending', variant: 'warning' as const },
  ineligible: { label: 'Ineligible', variant: 'danger' as const },
};

const caseStatusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  pending: { label: 'Pending', variant: 'warning' as const },
  closed: { label: 'Closed', variant: 'secondary' as const },
};

type TabType = 'overview' | 'cases' | 'sessions' | 'activity';

export default function EmployeeDetailPage() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const eligibility = eligibilityConfig[employeeData.eligibility.status as keyof typeof eligibilityConfig];

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'cases', label: 'Cases' },
    { id: 'sessions', label: 'Sessions' },
    { id: 'activity', label: 'Activity' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${employeeData.firstName} ${employeeData.lastName}`}
        description={`${employeeData.jobTitle} at ${employeeData.account.name}`}
        breadcrumbs={[
          { label: 'Employees', href: '/dashboard/employees' },
          { label: `${employeeData.firstName} ${employeeData.lastName}` },
        ]}
        actions={
          <div className="flex gap-3">
            <Button variant="outline" size="sm">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              Edit Employee
            </Button>
            <Button size="sm" asChild>
              <Link href="/dashboard/cases/new">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create Case
              </Link>
            </Button>
          </div>
        }
      />

      {/* Status Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={eligibility.variant}>EAP: {eligibility.label}</Badge>
        <span className="text-sm text-secondary-500">ID: {employeeData.id}</span>
        <span className="text-sm text-secondary-500">Hired: {employeeData.hireDate}</span>
      </div>

      {/* Tabs */}
      <div className="border-b-2 border-secondary-100">
        <nav className="flex gap-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'pb-3 text-sm font-medium transition-all duration-200 border-b-2 -mb-0.5',
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-secondary-500 hover:text-secondary-700'
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Personal Information</CardTitle>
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
              <CardTitle className="text-base">Employment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Account</p>
                  <TextLink href={`/dashboard/accounts/${employeeData.account.id}`} className="font-medium">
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

          {/* EAP Eligibility */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">EAP Eligibility</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Status</p>
                  <Badge variant={eligibility.variant}>{eligibility.label}</Badge>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Plan Type</p>
                  <p className="text-secondary-900">{employeeData.eligibility.planType}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Coverage Start</p>
                  <p className="text-secondary-900">{employeeData.eligibility.coverageStart}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Sessions Used</p>
                  <p className="text-secondary-900">
                    {employeeData.eligibility.sessionsUsed} of {employeeData.eligibility.sessionsAvailable}
                  </p>
                  <div className="mt-2 h-2 bg-secondary-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full"
                      style={{ width: `${(employeeData.eligibility.sessionsUsed / employeeData.eligibility.sessionsAvailable) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Emergency Contact - Full Width */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="text-base">Emergency Contact</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-secondary-500">Name</p>
                  <p className="font-medium text-secondary-900">{employeeData.emergencyContact.name}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Relationship</p>
                  <p className="text-secondary-900">{employeeData.emergencyContact.relationship}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Phone</p>
                  <p className="text-secondary-900">{employeeData.emergencyContact.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Email</p>
                  <p className="text-secondary-900">{employeeData.emergencyContact.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'cases' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Case History</CardTitle>
            <Button size="sm" asChild>
              <Link href="/dashboard/cases/new">Create New Case</Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {employeeData.cases.map(caseItem => {
                const caseStatus = caseStatusConfig[caseItem.status as keyof typeof caseStatusConfig];
                return (
                  <div key={caseItem.id} className="px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                          <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div>
                          <TextLink href={`/dashboard/cases/${caseItem.id}`} className="font-medium">
                            {caseItem.id}
                          </TextLink>
                          <p className="text-sm text-secondary-500">{caseItem.type} - {caseItem.provider}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={caseStatus.variant}>{caseStatus.label}</Badge>
                        <p className="text-xs text-secondary-400 mt-1">{caseItem.createdAt}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'sessions' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Session History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {employeeData.sessions.map(session => (
                <div key={session.id} className="px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-secondary-100 flex items-center justify-center text-secondary-600 font-medium text-sm">
                        #{session.id}
                      </div>
                      <div>
                        <p className="font-medium text-secondary-900">{session.date}</p>
                        <p className="text-sm text-secondary-500">{session.type} with {session.provider}</p>
                      </div>
                    </div>
                    <Badge variant="success">Completed</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'activity' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Activity Log</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { date: 'Jan 26, 2024', action: 'Session completed', details: 'Counseling session with Dr. Sarah Smith' },
                { date: 'Jan 22, 2024', action: 'Session completed', details: 'Counseling session with Dr. Sarah Smith' },
                { date: 'Jan 18, 2024', action: 'Session completed', details: 'Initial assessment with Dr. Sarah Smith' },
                { date: 'Jan 15, 2024', action: 'Case opened', details: 'Case CASE-001 created via self-referral' },
                { date: 'Aug 15, 2023', action: 'Case closed', details: 'Case CASE-089 (Financial Guidance) completed' },
              ].map((activity, index) => (
                <div key={index} className="flex gap-4">
                  <div className="w-2 h-2 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-secondary-900">{activity.action}</p>
                    <p className="text-sm text-secondary-500">{activity.details}</p>
                    <p className="text-xs text-secondary-400 mt-1">{activity.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
