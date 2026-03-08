'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent, Button, PageHeader } from '@/components/ui';
import { hotlineService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function CallLogPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);
  const router = useRouter();
  const { addToast } = useToast();

  // Form state
  const [callerName, setCallerName] = useState('');
  const [callerPhone, setCallerPhone] = useState('');
  const [callType, setCallType] = useState<
    'inquiry' | 'crisis' | 'follow_up' | 'referral' | 'complaint'
  >('inquiry');
  const [riskLevel, setRiskLevel] = useState<'none' | 'low' | 'medium' | 'high' | 'critical'>(
    'none',
  );
  const [summary, setSummary] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setIsTimerRunning(false);
    setError(null);

    try {
      await hotlineService.create({
        callerName,
        callerPhone,
        callType,
        riskLevel,
        summary,
        notes: notes || undefined,
        callDuration,
      });
      addToast({
        type: 'success',
        title: 'Call logged',
        message: 'The call has been logged successfully.',
      });
      router.push('/dashboard/hotline');
    } catch (err) {
      setError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Log Call"
        description="Record details of the current hotline call"
        breadcrumbs={[{ label: 'Hotline', href: '/dashboard/hotline' }, { label: 'Log Call' }]}
      />

      {/* Call Timer */}
      <Card className="border-primary-200 bg-primary-50">
        <CardContent className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100">
              <svg
                className="h-6 w-6 text-primary-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm text-primary-600">Call Duration</p>
              <p className="font-mono text-3xl font-bold text-primary-700">
                {formatDuration(callDuration)}
              </p>
            </div>
          </div>
          <Button
            variant={isTimerRunning ? 'danger' : 'outline'}
            onClick={() => setIsTimerRunning(!isTimerRunning)}
          >
            {isTimerRunning ? 'End Call' : 'Resume Timer'}
          </Button>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Caller Info */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Caller Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Caller Name <span className="text-danger-500">*</span>
                </label>
                <input
                  type="text"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  placeholder="Caller's name"
                  value={callerName}
                  onChange={(e) => setCallerName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Phone <span className="text-danger-500">*</span>
                </label>
                <input
                  type="tel"
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  placeholder="(555) 123-4567"
                  value={callerPhone}
                  onChange={(e) => setCallerPhone(e.target.value)}
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Call Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Call Type <span className="text-danger-500">*</span>
                </label>
                <select
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  value={callType}
                  onChange={(e) => setCallType(e.target.value as typeof callType)}
                  required
                >
                  <option value="inquiry">Inquiry</option>
                  <option value="crisis">Crisis</option>
                  <option value="follow_up">Follow-up</option>
                  <option value="referral">Referral</option>
                  <option value="complaint">Complaint</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Risk Level
                </label>
                <select
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  value={riskLevel}
                  onChange={(e) => setRiskLevel(e.target.value as typeof riskLevel)}
                >
                  <option value="none">No Risk Identified</option>
                  <option value="low">Low Risk</option>
                  <option value="medium">Medium Risk</option>
                  <option value="high">High Risk</option>
                  <option value="critical">Critical Risk</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Summary <span className="text-danger-500">*</span>
              </label>
              <input
                type="text"
                className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                placeholder="Brief summary of the call"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Call Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
              rows={5}
              placeholder="Enter detailed notes about the call..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <p className="mt-2 text-xs text-secondary-400">
              Include presenting issue, caller&apos;s emotional state, actions taken, and any
              follow-up required.
            </p>
          </CardContent>
        </Card>

        {/* Follow-up */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Follow-up Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Create new case
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Schedule session
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Flag for follow-up call
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Send resources via email
                </span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/hotline">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Call Log'}
          </Button>
        </div>
      </form>
    </div>
  );
}
