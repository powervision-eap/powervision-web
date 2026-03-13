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
  Textarea,
} from '@/components/ui';
import { accountsService, Account, AccountPoc } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function AccountPOCsPage() {
  const params = useParams();
  const accountId = params.id as string;
  const { addToast } = useToast();

  const [showAddPOC, setShowAddPOC] = useState(false);
  const [editingPoc, setEditingPoc] = useState<AccountPoc | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [pocs, setPocs] = useState<AccountPoc[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [accountRes, pocsRes] = await Promise.all([
          accountsService.getById(accountId),
          accountsService.getPocs(accountId),
        ]);
        if (!cancelled) {
          setAccount(accountRes.data.data);
          setPocs(pocsRes.data.data);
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
  }, [accountId]);

  const handleAddPoc = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    try {
      const authorizations: string[] = [];
      if (formData.get('auth_booking') === 'on') authorizations.push('booking');
      if (formData.get('auth_reports') === 'on') authorizations.push('reports');
      if (formData.get('auth_billing') === 'on') authorizations.push('billing');
      if (formData.get('auth_employee_management') === 'on')
        authorizations.push('employee_management');

      const response = await accountsService.createPoc(accountId, {
        firstName: formData.get('firstName') as string,
        lastName: formData.get('lastName') as string,
        email: formData.get('email') as string,
        phone: formData.get('phone') as string,
        designation: formData.get('designation') as string,
        jobTitle: (formData.get('jobTitle') as string) || undefined,
        contactLevel: (formData.get('contactLevel') as string) || null,
        department: (formData.get('department') as string) || null,
        address: (formData.get('address') as string) || null,
        code: formData.get('code') as string,
        authorizations: authorizations.length > 0 ? authorizations : null,
        isPrimary: formData.get('isPrimary') === 'on',
      });
      setPocs((prev) => [...prev, response.data.data]);
      setShowAddPOC(false);
      (e.target as HTMLFormElement).reset();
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

  const handleEditPoc = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPoc) return;
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    try {
      const authorizations: string[] = [];
      if (formData.get('auth_booking') === 'on') authorizations.push('booking');
      if (formData.get('auth_reports') === 'on') authorizations.push('reports');
      if (formData.get('auth_billing') === 'on') authorizations.push('billing');
      if (formData.get('auth_employee_management') === 'on')
        authorizations.push('employee_management');

      const res = await accountsService.updatePoc(accountId, editingPoc.id, {
        firstName: formData.get('firstName') as string,
        lastName: formData.get('lastName') as string,
        email: formData.get('email') as string,
        phone: formData.get('phone') as string,
        designation: formData.get('designation') as string,
        jobTitle: (formData.get('jobTitle') as string) || undefined,
        contactLevel: (formData.get('contactLevel') as string) || null,
        department: (formData.get('department') as string) || null,
        address: (formData.get('address') as string) || null,
        authorizations: authorizations.length > 0 ? authorizations : null,
        isPrimary: formData.get('isPrimary') === 'on',
      });
      setPocs((prev) => prev.map((p) => (p.id === editingPoc.id ? res.data.data : p)));
      setEditingPoc(null);
      addToast({ type: 'success', title: 'Updated', message: 'POC updated.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePoc = async (pocId: string) => {
    if (!confirm('Delete this POC?')) return;
    try {
      await accountsService.deletePoc(accountId, pocId);
      setPocs((prev) => prev.filter((p) => p.id !== pocId));
      addToast({ type: 'success', title: 'Deleted', message: 'POC removed.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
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

  const accountName = account?.name ?? 'Account';

  /** Shared form fields used by both Add and Edit dialogs */
  const PocFormFields = ({ poc }: { poc?: AccountPoc }) => (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Input
        label="First Name"
        name="firstName"
        placeholder="Jane"
        defaultValue={poc?.firstName ?? ''}
        required
      />
      <Input
        label="Last Name"
        name="lastName"
        placeholder="Smith"
        defaultValue={poc?.lastName ?? ''}
        required
      />
      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="jane@company.com"
        defaultValue={poc?.email ?? ''}
        required
      />
      <Input
        label="Phone *"
        name="phone"
        type="tel"
        placeholder="+63 912 345 6789"
        defaultValue={poc?.phone ?? ''}
        required
      />
      <Input
        label="Designation *"
        name="designation"
        placeholder="HR Director"
        defaultValue={poc?.designation ?? ''}
        required
      />
      <Input
        label="Job Title"
        name="jobTitle"
        placeholder="Senior Manager"
        defaultValue={poc?.jobTitle ?? ''}
      />
      <Input
        label="Contact Level"
        name="contactLevel"
        placeholder="Executive"
        defaultValue={poc?.contactLevel ?? ''}
      />
      <Input
        label="Department"
        name="department"
        placeholder="Human Resources"
        defaultValue={poc?.department ?? ''}
      />
      {!poc && <Input label="POC Code" name="code" placeholder="POC-001" required />}
      <div className="md:col-span-2">
        <Textarea
          label="Address"
          name="address"
          rows={2}
          placeholder="Complete address..."
          defaultValue={poc?.address ?? ''}
        />
      </div>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium text-secondary-700">Primary Contact</label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="isPrimary"
            defaultChecked={poc?.isPrimary ?? false}
            className="h-4 w-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
          />
          <span className="text-sm text-secondary-700">
            Mark as primary HR contact for this account
          </span>
        </label>
      </div>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium text-secondary-700">Authorizations</label>
        <div className="space-y-2">
          {[
            { name: 'auth_booking', label: 'Booking Management', key: 'booking' },
            { name: 'auth_reports', label: 'Reports Access', key: 'reports' },
            { name: 'auth_billing', label: 'Billing & Invoices', key: 'billing' },
            {
              name: 'auth_employee_management',
              label: 'Employee Management',
              key: 'employee_management',
            },
          ].map(({ name, label, key }) => (
            <label key={name} className="flex items-center gap-2">
              <input
                type="checkbox"
                name={name}
                defaultChecked={poc?.authorizations?.includes(key) ?? false}
                className="h-4 w-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-secondary-700">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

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
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add POC
          </Button>
        }
      />

      {/* Add POC Form */}
      {showAddPOC && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Point of Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddPoc}>
              <PocFormFields />
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="outline" type="button" onClick={() => setShowAddPOC(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Adding...' : 'Send Invitation'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Edit POC Dialog */}
      {editingPoc && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>
                Edit — {editingPoc.firstName} {editingPoc.lastName}
              </CardTitle>
              <Button
                variant="ghost"
                size="icon-sm"
                type="button"
                onClick={() => setEditingPoc(null)}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleEditPoc}>
              <PocFormFields poc={editingPoc} />
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="outline" type="button" onClick={() => setEditingPoc(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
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
            {pocs.length > 0 ? (
              pocs.map((poc) => (
                <div
                  key={poc.id}
                  className="p-6 transition-all duration-200 hover:bg-secondary-50/50"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-lg font-bold text-primary-600">
                        {poc.firstName[0]}
                        {poc.lastName[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-secondary-900">
                            {poc.firstName} {poc.lastName}
                          </h3>
                          <Badge variant={poc.isActive ? 'success' : 'secondary'}>
                            {poc.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                          {poc.isPrimary && <Badge variant="info">Primary</Badge>}
                        </div>
                        <p className="text-sm text-secondary-500">{poc.designation || 'N/A'}</p>
                        {poc.jobTitle && (
                          <p className="text-xs text-secondary-400">{poc.jobTitle}</p>
                        )}
                        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-secondary-600">
                          <div>
                            <span className="font-medium">Email:</span> {poc.email}
                          </div>
                          <div>
                            <span className="font-medium">Code:</span>{' '}
                            <span className="font-mono">{poc.code}</span>
                          </div>
                          {poc.phone && (
                            <div>
                              <span className="font-medium">Phone:</span> {poc.phone}
                            </div>
                          )}
                          {poc.department && (
                            <div>
                              <span className="font-medium">Dept:</span> {poc.department}
                            </div>
                          )}
                          {poc.contactLevel && (
                            <div>
                              <span className="font-medium">Level:</span> {poc.contactLevel}
                            </div>
                          )}
                          {poc.address && (
                            <div className="col-span-2">
                              <span className="font-medium">Address:</span> {poc.address}
                            </div>
                          )}
                          {poc.authorizations && poc.authorizations.length > 0 && (
                            <div className="col-span-2">
                              <span className="font-medium">Authorizations:</span>{' '}
                              <div className="mt-1 flex flex-wrap gap-1">
                                {poc.authorizations.map((auth) => (
                                  <span
                                    key={auth}
                                    className="rounded-lg bg-primary-100 px-2 py-0.5 text-primary-700"
                                  >
                                    {auth.replace('_', ' ')}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setEditingPoc(poc)}
                        title="Edit POC"
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                          />
                        </svg>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => void handleDeletePoc(poc.id)}
                        title="Delete POC"
                      >
                        <svg
                          className="h-4 w-4 text-danger-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </Button>
                    </div>
                  </div>
                  <div className="mt-4 border-t-2 border-secondary-100 pt-4">
                    <p className="text-xs text-secondary-400">
                      Added: {new Date(poc.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="p-6 text-center text-secondary-500">No points of contact found.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
