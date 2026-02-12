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
    const fetchCases = async () => {
      try {
        setIsLoadingCases(true);
        const response = await casesService.list({ page: 1, limit: 20 });
        setCases(response.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoadingCases(false);
      }
    };
    fetchCases();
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
        <div className="h-8 w-48 bg-secondary-200 rounded-xl animate-pulse" />
        <div className="h-32 bg-secondary-100 rounded-2xl animate-pulse" />
        <div className="h-96 bg-secondary-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Link to Existing Case"
        description="Connect this call to an existing case"
        breadcrumbs={[
          { label: 'Hotline', href: '/dashboard/hotline' },
          { label: 'Link Case' },
        ]}
      />

      {/* Caller Info */}
      <Card className="bg-secondary-50">
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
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
        <div className="p-4 bg-danger-50 border-2 border-danger-200 rounded-2xl">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      {/* Search Existing Cases */}
      <Card>
        <CardHeader>
          <CardTitle>Search Cases</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Search by case ID, type, or provider..."
          />
        </CardContent>
      </Card>

      {/* Existing Cases */}
      <Card>
        <CardHeader>
          <CardTitle>Available Cases ({cases.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {cases.map(caseItem => (
              <button
                key={caseItem.id}
                onClick={() => setSelectedCase(caseItem.id)}
                className={cn(
                  'w-full p-6 text-left transition-all duration-200',
                  selectedCase === caseItem.id
                    ? 'bg-primary-50 border-l-4 border-l-primary-500'
                    : 'hover:bg-secondary-50/50'
                )}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-medium text-secondary-900">{caseItem.caseNumber}</span>
                      <Badge variant={caseItem.status === 'open' || caseItem.status === 'in_progress' ? 'success' : 'secondary'}>
                        {caseItem.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <p className="text-secondary-700 mt-1">{caseItem.summary}</p>
                    <p className="text-sm text-secondary-500 mt-1">Category: {caseItem.categoryCode || 'Uncategorized'}</p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="text-secondary-500">Created: {new Date(caseItem.createdAt).toLocaleDateString()}</p>
                    <p className="text-secondary-600 mt-1">{caseItem.sessionsUsed} sessions used</p>
                  </div>
                </div>
                {selectedCase === caseItem.id && (
                  <div className="mt-4 pt-4 border-t border-primary-200 flex items-center gap-2 text-primary-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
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
              <label className="block text-sm font-medium text-secondary-700 mb-2">Reason for Linking</label>
              <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 mb-4">
                <option value="">Select reason</option>
                <option value="followup">Follow-up call</option>
                <option value="scheduling">Scheduling inquiry</option>
                <option value="update">Status update</option>
                <option value="crisis">Crisis related to case</option>
                <option value="other">Other</option>
              </select>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Notes</label>
              <textarea
                className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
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
