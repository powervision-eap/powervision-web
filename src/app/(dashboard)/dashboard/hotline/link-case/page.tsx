'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Input,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { hotlineService } from '@/lib/services';
import { casesService, type Case } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function LinkCasePage() {
  const [selectedCase, setSelectedCase] = useState<string | null>(null);
  const [isLinking, setIsLinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cases, setCases] = useState<Case[]>([]);
  const [isLoadingCases, setIsLoadingCases] = useState(true);
  const router = useRouter();
  const { addToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    const fetchCases = async () => {
      try {
        setIsLoadingCases(true);
        const response = await casesService.list({ page: 1, limit: 20 });
        if (!cancelled) {
          setCases(response.data.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoadingCases(false);
        }
      }
    };
    void fetchCases();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLink = async () => {
    if (!selectedCase) return;
    setIsLinking(true);
    setError(null);

    try {
      await hotlineService.linkCase('current', { caseId: selectedCase });
      addToast({
        type: 'success',
        title: 'Call linked',
        message: `Call has been linked to case ${selectedCase.slice(0, 8)}.`,
      });
      router.push('/dashboard/hotline');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLinking(false);
    }
  };

  if (isLoadingCases) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-32 animate-pulse rounded-2xl bg-secondary-100" />
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Link to Existing Case"
        description="Connect this call to an existing case"
        breadcrumbs={[{ label: 'Hotline', href: '/dashboard/hotline' }, { label: 'Link Case' }]}
      />

      {/* Caller Info */}
      <Card className="bg-secondary-50">
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 font-bold text-primary-600">
              --
            </div>
            <div>
              <p className="font-medium text-secondary-900">Current Caller</p>
              <p className="text-sm text-secondary-500">Link this call to an existing case</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      {/* Search Existing Cases */}
      <Card>
        <CardHeader>
          <CardTitle>Search Cases</CardTitle>
        </CardHeader>
        <CardContent>
          <Input placeholder="Search by case ID, type, or provider..." />
        </CardContent>
      </Card>

      {/* Existing Cases */}
      <Card>
        <CardHeader>
          <CardTitle>Available Cases ({cases.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {cases.map((caseItem) => (
              <button
                key={caseItem.id}
                onClick={() => setSelectedCase(caseItem.id)}
                className={cn(
                  'w-full p-6 text-left transition-all duration-200',
                  selectedCase === caseItem.id
                    ? 'border-l-4 border-l-primary-500 bg-primary-50'
                    : 'hover:bg-secondary-50/50',
                )}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-medium text-secondary-900">
                        {caseItem.caseNumber}
                      </span>
                      <Badge
                        variant={
                          caseItem.status === 'open' || caseItem.status === 'in_progress'
                            ? 'success'
                            : 'secondary'
                        }
                      >
                        {caseItem.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <p className="mt-1 text-secondary-700">{caseItem.summary}</p>
                    <p className="mt-1 text-sm text-secondary-500">
                      Category: {caseItem.categoryCode || 'Uncategorized'}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="text-secondary-500">
                      Created: {new Date(caseItem.createdAt).toLocaleDateString()}
                    </p>
                    <p className="mt-1 text-secondary-600">{caseItem.sessionsUsed} sessions used</p>
                  </div>
                </div>
                {selectedCase === caseItem.id && (
                  <div className="mt-4 flex items-center gap-2 border-t border-primary-200 pt-4 text-primary-600">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="font-medium">Selected for linking</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Link Reason */}
      {selectedCase && (
        <Card>
          <CardHeader>
            <CardTitle>Link Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Reason for Linking
              </label>
              <select className="mb-4 w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                <option value="">Select reason</option>
                <option value="followup">Follow-up call</option>
                <option value="scheduling">Scheduling inquiry</option>
                <option value="update">Status update</option>
                <option value="crisis">Crisis related to case</option>
                <option value="other">Other</option>
              </select>
              <label className="mb-2 block text-sm font-medium text-secondary-700">Notes</label>
              <textarea
                className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                rows={3}
                placeholder="Additional notes about this call..."
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline" asChild>
          <Link href="/dashboard/cases/new">Create New Case Instead</Link>
        </Button>
        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/hotline">Cancel</Link>
          </Button>
          <Button onClick={handleLink} disabled={!selectedCase || isLinking}>
            {isLinking ? 'Linking...' : 'Link Call to Case'}
          </Button>
        </div>
      </div>
    </div>
  );
}
