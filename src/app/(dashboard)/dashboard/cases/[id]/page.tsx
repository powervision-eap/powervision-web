'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  TextLink,
  Textarea,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';
import { casesService, type Case, type CaseNote } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useModulePermissions } from '@/hooks/usePermission';

const statusConfig: Record<
  string,
  { label: string; variant: 'success' | 'warning' | 'secondary' | 'info' | 'danger' }
> = {
  open: { label: 'Open', variant: 'success' },
  in_progress: { label: 'In Progress', variant: 'info' },
  closed: { label: 'Closed', variant: 'secondary' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
};

const priorityConfig: Record<
  string,
  { label: string; variant: 'danger' | 'warning' | 'secondary' | 'info' }
> = {
  critical: { label: 'Critical', variant: 'danger' },
  high: { label: 'High', variant: 'danger' },
  medium: { label: 'Medium', variant: 'warning' },
  low: { label: 'Low', variant: 'secondary' },
};

type TabType = 'overview' | 'notes' | 'documents';

export default function CaseDetailPage() {
  const params = useParams();
  const caseId = params.id as string;
  // TC-7.2: Gate action buttons by granular module permissions
  const { canCreate, canUpdate } = useModulePermissions('session_log');
  // C-2: Schedule Session uses scheduler_portal, not session_log
  const { canCreate: canSchedule } = useModulePermissions('scheduler_portal');

  const [caseData, setCaseData] = useState<Case | null>(null);
  const [notes, setNotes] = useState<CaseNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [newNote, setNewNote] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const [caseResponse, notesResponse] = await Promise.all([
          casesService.getById(caseId),
          casesService.getNotes(caseId),
        ]);
        if (!cancelled) {
          setCaseData(caseResponse.data.data);
          setNotes(notesResponse.data.data);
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
  }, [caseId]);

  const handleEditCase = () => {
    addToast({
      type: 'info',
      title: 'Edit mode',
      message: 'Opening case editor...',
    });
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    setIsAddingNote(true);
    try {
      const response = await casesService.createNote(caseId, {
        content: newNote,
        isConfidential: false,
      });
      setNotes((prev) => [response.data.data, ...prev]);
      setNewNote('');
      addToast({
        type: 'success',
        title: 'Note added',
        message: 'Your note has been saved to the case.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        message: getErrorMessage(err),
      });
    } finally {
      setIsAddingNote(false);
    }
  };

  const handleUploadDocument = () => {
    addToast({
      type: 'info',
      title: 'Upload',
      message: 'Document upload dialog would open here.',
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-secondary-100" />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  if (!caseData) return null;

  const status = statusConfig[caseData.status] ?? {
    label: caseData.status,
    variant: 'secondary' as const,
  };
  const priority = priorityConfig[caseData.priority] ?? {
    label: caseData.priority,
    variant: 'secondary' as const,
  };

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'notes', label: 'Notes' },
    { id: 'documents', label: 'Documents' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Case ${caseData.caseNumber}`}
        description={`${caseData.categoryCode || 'Uncategorized'} - ${caseData.summary}`}
        breadcrumbs={[{ label: 'Cases', href: '/dashboard/cases' }, { label: caseData.caseNumber }]}
        actions={
          <div className="flex gap-3">
            {canUpdate && (
              <Button variant="outline" size="sm" onClick={handleEditCase}>
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
                Edit Case
              </Button>
            )}
            {canSchedule && (
              <Button size="sm" asChild>
                <Link href="/dashboard/scheduling/new">
                  <svg
                    className="mr-2 h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  Schedule Session
                </Link>
              </Button>
            )}
          </div>
        }
      />

      {/* Status Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={status.variant}>{status.label}</Badge>
        <Badge variant={priority.variant}>Priority: {priority.label}</Badge>
        <span className="text-sm text-secondary-500">
          Created: {new Date(caseData.createdAt).toLocaleDateString()}
        </span>
        <span className="text-sm text-secondary-500">
          Updated: {new Date(caseData.updatedAt).toLocaleDateString()}
        </span>
      </div>

      {/* Tabs */}
      <div className="border-b-2 border-secondary-100">
        <nav className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                '-mb-0.5 border-b-2 pb-3 text-sm font-medium transition-all duration-200',
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-secondary-500 hover:text-secondary-700',
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Case Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Case Info</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Case Number</p>
                  <p className="font-medium text-secondary-900">{caseData.caseNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Category</p>
                  <p className="text-secondary-900">{caseData.categoryCode || 'Uncategorized'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Subcategory</p>
                  <p className="text-secondary-900">{caseData.subcategoryCode || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Employee</p>
                  <TextLink
                    href={`/dashboard/employees/${caseData.employeeId}`}
                    className="font-medium"
                  >
                    {caseData.employeeId}
                  </TextLink>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Account</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Account ID</p>
                  <TextLink
                    href={`/dashboard/accounts/${caseData.accountId}`}
                    className="font-medium"
                  >
                    {caseData.accountId}
                  </TextLink>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Provider */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Provider</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Assigned Provider</p>
                  {caseData.assignedProviderId ? (
                    <TextLink
                      href={`/dashboard/providers/${caseData.assignedProviderId}`}
                      className="font-medium"
                    >
                      {caseData.assignedProviderId}
                    </TextLink>
                  ) : (
                    <p className="italic text-secondary-400">Unassigned</p>
                  )}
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
              <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                <div>
                  <p className="text-sm text-secondary-500">Status</p>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Priority</p>
                  <Badge variant={priority.variant}>{priority.label}</Badge>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Sessions Used</p>
                  <p className="font-medium text-secondary-900">
                    {caseData.sessionsUsed} of {caseData.sessionLimit}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Opened</p>
                  <p className="font-medium text-secondary-900">
                    {new Date(caseData.openedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {caseData.description && (
                <div className="mt-6">
                  <p className="mb-2 text-sm text-secondary-500">Description</p>
                  <p className="rounded-xl bg-secondary-50 p-4 text-secondary-700">
                    {caseData.description}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'notes' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Case Notes</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Add Note Form — only shown to users with session_log:create */}
            {canCreate && (
              <div className="mb-6">
                <Textarea
                  rows={3}
                  placeholder="Add a note..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />
                <div className="mt-2 flex justify-end">
                  <Button
                    size="sm"
                    onClick={handleAddNote}
                    disabled={isAddingNote || !newNote.trim()}
                  >
                    {isAddingNote ? 'Adding...' : 'Add Note'}
                  </Button>
                </div>
              </div>
            )}

            {/* Notes List */}
            <div className="divide-y divide-secondary-100">
              {notes.length === 0 ? (
                <p className="py-8 text-center text-secondary-500">No notes yet</p>
              ) : (
                notes.map((note) => (
                  <div key={note.id} className="py-4">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="font-medium text-secondary-900">{note.authorId}</span>
                      <span className="text-sm text-secondary-400">
                        {new Date(note.createdAt).toLocaleDateString()}
                      </span>
                      {note.isConfidential && (
                        <Badge variant="warning" size="sm">
                          Confidential
                        </Badge>
                      )}
                    </div>
                    <p className="text-secondary-700">{note.content}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'documents' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Documents</CardTitle>
            {canCreate && (
              <Button size="sm" onClick={handleUploadDocument}>
                Upload Document
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <div className="py-12 text-center">
              <svg
                className="mx-auto mb-4 h-12 w-12 text-secondary-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-secondary-500">No documents uploaded yet</p>
              {canCreate && (
                <Button variant="outline" size="sm" className="mt-4" onClick={handleUploadDocument}>
                  Upload First Document
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
