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
} from '@/components/ui';

const caseNotes = [
  {
    id: 'note-1',
    date: 'Jan 26, 2024',
    type: 'Session Note',
    session: '#3',
    content: 'Client reported improvement in sleep patterns. Discussed coping strategies for work-related stress. Client is practicing mindfulness exercises as discussed in previous session. Will continue to monitor progress.',
    author: 'Dr. Sarah Smith',
  },
  {
    id: 'note-2',
    date: 'Jan 22, 2024',
    type: 'Session Note',
    session: '#2',
    content: 'Follow-up session. Client expressed frustration with workplace dynamics. Explored root causes of anxiety triggers. Introduced cognitive behavioral techniques for managing intrusive thoughts.',
    author: 'Dr. Sarah Smith',
  },
  {
    id: 'note-3',
    date: 'Jan 18, 2024',
    type: 'Session Note',
    session: '#1',
    content: 'Initial assessment completed. Client presenting with work-related stress and generalized anxiety. No current risk factors identified. Recommended weekly sessions for 12-week treatment plan.',
    author: 'Dr. Sarah Smith',
  },
  {
    id: 'note-4',
    date: 'Jan 16, 2024',
    type: 'Administrative Note',
    session: null,
    content: 'Case assigned by scheduling team. Initial appointment scheduled for Jan 18.',
    author: 'System',
  },
];

export default function CaseNotesPage() {
  const [newNote, setNewNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitting(false);
    setNewNote('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Case Notes"
        description="View and add notes for CASE-001"
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: 'My Cases', href: '/dashboard/providers/cases' },
          { label: 'CASE-001', href: '/dashboard/providers/cases/CASE-001' },
          { label: 'Notes' },
        ]}
      />

      {/* Case Context */}
      <Card className="bg-secondary-50">
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
                JD
              </div>
              <div>
                <p className="font-medium text-secondary-900">John Doe</p>
                <p className="text-sm text-secondary-500">CASE-001 • Counseling</p>
                <p className="text-sm text-secondary-500">Acme Corporation</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard/providers/cases/CASE-001">View Case</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/dashboard/providers/sessions/log?case=CASE-001">Log Session</Link>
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
              <select className="w-full md:w-64 px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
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
            <div className="flex justify-end gap-3 mt-4">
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
          <CardTitle>Notes History ({caseNotes.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {caseNotes.map(note => (
              <div key={note.id} className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-2 h-2 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={note.type === 'Session Note' ? 'default' : 'secondary'}>
                          {note.type}
                        </Badge>
                        {note.session && (
                          <span className="text-sm text-secondary-500">Session {note.session}</span>
                        )}
                      </div>
                      <span className="text-sm text-secondary-400">{note.date}</span>
                    </div>
                    <p className="text-secondary-700 whitespace-pre-wrap">{note.content}</p>
                    <p className="text-sm text-secondary-400 mt-2">— {note.author}</p>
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
