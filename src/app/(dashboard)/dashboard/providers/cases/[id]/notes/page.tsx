'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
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
import { casesService, Case, CaseNote } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function CaseNotesPage() {
  const params = useParams();
  const caseId = params.id as string;

  const [caseData, setCaseData] = useState<Case | null>(null);
  const [notes, setNotes] = useState<CaseNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [noteType, setNoteType] = useState('general');
  const [isConfidential, setIsConfidential] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [caseResponse, notesResponse] = await Promise.all([
          casesService.getById(caseId),
          casesService.getNotes(caseId),
        ]);
        setCaseData(caseResponse.data.data);
        setNotes(notesResponse.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [caseId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setIsSubmitting(true);

    try {
      const response = await casesService.createNote(caseId, {
        content: newNote,
        isConfidential,
      });
      setNotes(prev => [response.data.data, ...prev]);
      setNewNote('');
      setIsConfidential(false);
      addToast({
        type: 'success',
        title: 'Note added',
        message: 'Your note has been saved successfully.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to add note',
        message: getErrorMessage(err),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-secondary-200 rounded-xl animate-pulse" />
        <div className="h-32 bg-secondary-100 rounded-2xl animate-pulse" />
        <div className="h-48 bg-secondary-100 rounded-2xl animate-pulse" />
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
        title="Case Notes"
        description={`View and add notes for ${caseData?.caseNumber ?? caseId}`}
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: 'My Cases', href: '/dashboard/providers/cases' },
          { label: caseData?.caseNumber ?? caseId, href: `/dashboard/providers/cases/${caseId}` },
          { label: 'Notes' },
        ]}
      />

      {/* Case Context */}
      <Card className="bg-secondary-50">
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
                {caseData?.caseNumber?.slice(0, 2) ?? 'CA'}
              </div>
              <div>
                <p className="font-medium text-secondary-900">{caseData?.summary ?? 'Case'}</p>
                <p className="text-sm text-secondary-500">{caseData?.caseNumber ?? caseId} {caseData?.categoryCode ? `- ${caseData.categoryCode}` : ''}</p>
                <p className="text-sm text-secondary-500">Sessions: {caseData?.sessionsUsed ?? 0} / {caseData?.sessionLimit ?? 0}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/dashboard/providers/cases/${caseId}`}>View Case</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href={`/dashboard/providers/sessions/log?case=${caseId}`}>Log Session</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add New Note */}
      <Card>
        <CardHeader>
          <CardTitle>Add Note</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-secondary-700 mb-2">Note Type</label>
              <select
                value={noteType}
                onChange={(e) => setNoteType(e.target.value)}
                className="w-full md:w-64 px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
              >
                <option value="general">General Note</option>
                <option value="clinical">Clinical Observation</option>
                <option value="treatment">Treatment Plan Update</option>
                <option value="admin">Administrative Note</option>
              </select>
            </div>
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
              rows={4}
              placeholder="Enter your note here..."
            />
            <div className="flex items-center justify-between mt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isConfidential}
                  onChange={(e) => setIsConfidential(e.target.checked)}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700">Mark as confidential</span>
              </label>
              <Button type="submit" disabled={!newNote.trim() || isSubmitting}>
                {isSubmitting ? 'Adding...' : 'Add Note'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Notes Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Notes History ({notes.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {notes.length > 0 ? notes.map(note => (
              <div key={note.id} className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-2 h-2 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={note.isConfidential ? 'warning' : 'default'}>
                          {note.isConfidential ? 'Confidential' : 'Note'}
                        </Badge>
                      </div>
                      <span className="text-sm text-secondary-400">
                        {new Date(note.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-secondary-700 whitespace-pre-wrap">{note.content}</p>
                    <p className="text-sm text-secondary-400 mt-2">Author: {note.authorId}</p>
                  </div>
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-secondary-500">
                No notes yet. Add the first note above.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
