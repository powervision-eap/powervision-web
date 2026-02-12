'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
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
import { accountsService, Account, AccountPoc } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function AccountPOCsPage() {
  const params = useParams();
  const accountId = params.id as string;
  const { addToast } = useToast();

  const [showAddPOC, setShowAddPOC] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [pocs, setPocs] = useState<AccountPoc[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [accountRes, pocsRes] = await Promise.all([
          accountsService.getById(accountId),
          accountsService.getPocs(accountId),
        ]);
        setAccount(accountRes.data.data);
        setPocs(pocsRes.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [accountId]);

  const handleAddPoc = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    try {
      const response = await accountsService.createPoc(accountId, {
        firstName: formData.get('firstName') as string,
        lastName: formData.get('lastName') as string,
        email: formData.get('email') as string,
        designation: formData.get('designation') as string,
        code: formData.get('code') as string,
      });
      setPocs(prev => [...prev, response.data.data]);
      setShowAddPOC(false);
      addToast({
        type: 'success',
        title: 'POC added',
        message: 'Point of contact has been added successfully.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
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

  const accountName = account?.name ?? 'Account';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Points of Contact"
        description={`Manage HR contacts for ${accountName}`}
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: accountName, href: `/dashboard/accounts/${accountId}` },
          { label: 'POCs' },
        ]}
        actions={
          <Button size="sm" onClick={() => setShowAddPOC(!showAddPOC)}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add POC
          </Button>
        }
      />

      {showAddPOC && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Point of Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddPoc}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="First Name" name="firstName" placeholder="Jane" required />
                <Input label="Last Name" name="lastName" placeholder="Smith" required />
                <Input label="Email" name="email" type="email" placeholder="jane@company.com" required />
                <Input label="Designation" name="designation" placeholder="HR Director" />
                <Input label="POC Code" name="code" placeholder="POC-001" />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <Button variant="outline" type="button" onClick={() => setShowAddPOC(false)}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Adding...' : 'Send Invitation'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Current Contacts ({pocs.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {pocs.length > 0 ? pocs.map(poc => (
              <div key={poc.id} className="p-6 hover:bg-secondary-50/50 transition-all duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-lg">
                      {poc.firstName[0]}{poc.lastName[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-secondary-900">{poc.firstName} {poc.lastName}</h3>
                        <Badge variant="success">Active</Badge>
                      </div>
                      <p className="text-sm text-secondary-500">{poc.designation || 'N/A'}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-secondary-600">
                        <span>{poc.email}</span>
                        <span className="font-mono">{poc.code}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon-sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </Button>
                    <Button variant="ghost" size="icon-sm">
                      <svg className="w-4 h-4 text-danger-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </Button>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-secondary-100">
                  <p className="text-xs text-secondary-400">Added: {new Date(poc.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            )) : (
              <p className="p-6 text-secondary-500 text-center">No points of contact found.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
