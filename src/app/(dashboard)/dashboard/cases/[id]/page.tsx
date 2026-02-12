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
import { useToast } from '@/stores/ui-store';

// Mock case data
const caseData = {
  id: 'CASE-001',
  status: 'active',
  priority: 'high',
  createdAt: 'Jan 15, 2024',
  updatedAt: 'Jan 28, 2024',
  employee: {
    id: 'emp-1',
    name: 'John Doe',
    email: 'john.doe@acme.com',
    phone: '(555) 123-4567',
    department: 'Engineering',
  },
  account: {
    id: 'acc-1',
    name: 'Acme Corporation',
    plan: 'Enhanced - 12 Sessions',
  },
  caseDetails: {
    type: 'Counseling',
    referralSource: 'Self-Referral',
    presentingIssue: 'Work-related stress and anxiety affecting productivity and work-life balance.',
    sessionsAuthorized: 12,
    sessionsUsed: 3,
    preferredLanguage: 'English',
  },
  provider: {
    id: 'prov-1',
    name: 'Dr. Sarah Smith',
    specialty: 'Counseling',
    email: 'sarah.smith@provider.com',
    phone: '(555) 987-6543',
  },
  sessions: [
    { id: 1, date: 'Jan 18, 2024', time: '10:00 AM', type: 'Video', status: 'completed', notes: 'Initial assessment completed' },
    { id: 2, date: 'Jan 22, 2024', time: '10:00 AM', type: 'Video', status: 'completed', notes: 'Follow-up session' },
    { id: 3, date: 'Jan 26, 2024', time: '2:00 PM', type: 'Video', status: 'completed', notes: 'Progress review' },
    { id: 4, date: 'Jan 30, 2024', time: '10:00 AM', type: 'Video', status: 'scheduled', notes: '' },
  ],
  notes: [
    { id: 1, date: 'Jan 15, 2024', author: 'System', content: 'Case created via self-referral hotline' },
    { id: 2, date: 'Jan 16, 2024', author: 'Jane Admin', content: 'Assigned to Dr. Sarah Smith based on availability and specialty match' },
    { id: 3, date: 'Jan 18, 2024', author: 'Dr. Sarah Smith', content: 'Initial assessment completed. Client presenting with work-related stress. Recommended weekly sessions.' },
  ],
};

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  pending: { label: 'Pending', variant: 'warning' as const },
  closed: { label: 'Closed', variant: 'secondary' as const },
  on_hold: { label: 'On Hold', variant: 'info' as const },
};

const priorityConfig = {
  high: { label: 'High', variant: 'danger' as const },
  medium: { label: 'Medium', variant: 'warning' as const },
  low: { label: 'Low', variant: 'secondary' as const },
};

const sessionStatusConfig = {
  completed: { label: 'Completed', variant: 'success' as const },
  scheduled: { label: 'Scheduled', variant: 'info' as const },
  cancelled: { label: 'Cancelled', variant: 'danger' as const },
  no_show: { label: 'No Show', variant: 'warning' as const },
};

type TabType = 'overview' | 'sessions' | 'notes' | 'documents';

export default function CaseDetailPage() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const { addToast } = useToast();

  const handleEditCase = () => {
    addToast({
      type: 'info',
      title: 'Edit mode',
      message: 'Opening case editor...',
    });
  };

  const handleAddNote = () => {
    addToast({
      type: 'success',
      title: 'Note added',
      message: 'Your note has been saved to the case.',
    });
  };

  const handleUploadDocument = () => {
    addToast({
      type: 'info',
      title: 'Upload',
      message: 'Document upload dialog would open here.',
    });
  };

  const status = statusConfig[caseData.status as keyof typeof statusConfig];
  const priority = priorityConfig[caseData.priority as keyof typeof priorityConfig];

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'sessions', label: 'Sessions' },
    { id: 'notes', label: 'Notes' },
    { id: 'documents', label: 'Documents' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Case ${caseData.id}`}
        description={`${caseData.caseDetails.type} - ${caseData.employee.name}`}
        breadcrumbs={[
          { label: 'Cases', href: '/dashboard/cases' },
          { label: caseData.id },
        ]}
        actions={
          <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={handleEditCase}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              Edit Case
            </Button>
            <Button size="sm" asChild>
              <Link href="/dashboard/scheduling/new">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Schedule Session
              </Link>
            </Button>
          </div>
        }
      />

      {/* Status Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={status.variant}>{status.label}</Badge>
        <Badge variant={priority.variant}>Priority: {priority.label}</Badge>
        <span className="text-sm text-secondary-500">Created: {caseData.createdAt}</span>
        <span className="text-sm text-secondary-500">Updated: {caseData.updatedAt}</span>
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
          {/* Employee Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Employee</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Name</p>
                  <TextLink href={`/dashboard/employees/${caseData.employee.id}`} className="font-medium">
                    {caseData.employee.name}
                  </TextLink>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Email</p>
                  <p className="text-secondary-900">{caseData.employee.email}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Phone</p>
                  <p className="text-secondary-900">{caseData.employee.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Department</p>
                  <p className="text-secondary-900">{caseData.employee.department}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Account</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Company</p>
                  <TextLink href={`/dashboard/accounts/${caseData.account.id}`} className="font-medium">
                    {caseData.account.name}
                  </TextLink>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">EAP Plan</p>
                  <p className="text-secondary-900">{caseData.account.plan}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Provider Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Provider</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Name</p>
                  <TextLink href={`/dashboard/providers/${caseData.provider.id}`} className="font-medium">
                    {caseData.provider.name}
                  </TextLink>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Specialty</p>
                  <p className="text-secondary-900">{caseData.provider.specialty}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Email</p>
                  <p className="text-secondary-900">{caseData.provider.email}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Phone</p>
                  <p className="text-secondary-900">{caseData.provider.phone}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Case Details - Full Width */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="text-base">Case Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-secondary-500">Case Type</p>
                  <p className="font-medium text-secondary-900">{caseData.caseDetails.type}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Referral Source</p>
                  <p className="font-medium text-secondary-900">{caseData.caseDetails.referralSource}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Sessions Used</p>
                  <p className="font-medium text-secondary-900">
                    {caseData.caseDetails.sessionsUsed} of {caseData.caseDetails.sessionsAuthorized}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Preferred Language</p>
                  <p className="font-medium text-secondary-900">{caseData.caseDetails.preferredLanguage}</p>
                </div>
              </div>
              <div className="mt-6">
                <p className="text-sm text-secondary-500 mb-2">Presenting Issue</p>
                <p className="text-secondary-700 bg-secondary-50 rounded-xl p-4">
                  {caseData.caseDetails.presentingIssue}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'sessions' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Session History</CardTitle>
            <Button size="sm" asChild>
              <Link href="/dashboard/scheduling/new">Schedule New Session</Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {caseData.sessions.map(session => {
                const sessionStatus = sessionStatusConfig[session.status as keyof typeof sessionStatusConfig];
                return (
                  <div key={session.id} className="px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 font-medium">
                          #{session.id}
                        </div>
                        <div>
                          <p className="font-medium text-secondary-900">{session.date} at {session.time}</p>
                          <p className="text-sm text-secondary-500">{session.type} Session</p>
                        </div>
                      </div>
                      <Badge variant={sessionStatus.variant}>{sessionStatus.label}</Badge>
                    </div>
                    {session.notes && (
                      <p className="mt-3 text-sm text-secondary-600 pl-14">{session.notes}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'notes' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Case Notes</CardTitle>
            <Button size="sm" onClick={handleAddNote}>Add Note</Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {caseData.notes.map(note => (
                <div key={note.id} className="px-6 py-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-medium text-secondary-900">{note.author}</span>
                    <span className="text-sm text-secondary-400">{note.date}</span>
                  </div>
                  <p className="text-secondary-700">{note.content}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'documents' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Documents</CardTitle>
            <Button size="sm" onClick={handleUploadDocument}>Upload Document</Button>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <svg className="w-12 h-12 mx-auto text-secondary-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-secondary-500">No documents uploaded yet</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={handleUploadDocument}>Upload First Document</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
