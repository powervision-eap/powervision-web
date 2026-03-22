'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Badge,
  PageHeader,
  NativeSelectField,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui';
import { providersService, accountsService } from '@/lib/services';
import type { ServiceAssignment, Provider } from '@/lib/services';
import type { Account } from '@/lib/services/accounts';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { serviceAssignmentSchema, type ServiceAssignmentInput } from '@/lib/validators';

export default function ProviderAssignmentsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();

  const [provider, setProvider] = useState<Provider | null>(null);
  const [assignments, setAssignments] = useState<ServiceAssignment[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<ServiceAssignmentInput>({
    resolver: zodResolver(serviceAssignmentSchema),
    mode: 'onTouched',
    defaultValues: { providerId: id, isPrimary: false },
  });

  const fetchData = async (signal?: AbortSignal) => {
    try {
      setIsLoading(true);
      const [provRes, assignRes, accRes] = await Promise.all([
        providersService.getById(id, signal),
        providersService.getServiceAssignments(id, signal),
        accountsService.list({ limit: 200 }, signal),
      ]);
      setProvider(provRes.data.data);
      setAssignments(assignRes.data.data);
      setAccounts(accRes.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void fetchData(controller.signal);
    return () => controller.abort();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = async (data: ServiceAssignmentInput) => {
    setIsSubmitting(true);
    try {
      await providersService.createServiceAssignment({
        providerId: id,
        accountId: data.accountId,
        serviceCodeId: data.serviceCodeId || null,
        isPrimary: data.isPrimary ?? false,
        startDate: data.startDate,
        endDate: data.endDate || null,
      });
      addToast({
        type: 'success',
        title: 'Assignment added',
        message: 'Service assignment created.',
      });
      setShowAddForm(false);
      resetForm({ providerId: id, isPrimary: false });
      void fetchData();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (assignId: string) => {
    setDeletingId(assignId);
    try {
      await providersService.deleteServiceAssignment(assignId);
      setAssignments((prev) => prev.filter((a) => a.id !== assignId));
      addToast({ type: 'success', title: 'Removed', message: 'Service assignment removed.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setDeletingId(null);
    }
  };

  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error}</p>
        <Button variant="outline" onClick={() => void fetchData()}>
          Try Again
        </Button>
      </div>
    );
  }

  const providerName = provider ? `${provider.firstName} ${provider.lastName}` : 'Counselor';

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Service Assignments"
        description={`Account assignments for ${providerName}`}
        breadcrumbs={[
          { label: 'Counselors', href: '/dashboard/providers' },
          { label: providerName, href: `/dashboard/providers/${id}` },
          { label: 'Assignments' },
        ]}
        actions={
          <Button onClick={() => setShowAddForm((v) => !v)}>
            {showAddForm ? 'Cancel' : '+ Add Assignment'}
          </Button>
        }
      />

      {/* Add form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>New Assignment</CardTitle>
          </CardHeader>
          <CardContent>
            <form ref={formRef} onSubmit={handleSubmit(onSubmit, onValidationError)} noValidate>
              <input type="hidden" {...register('providerId')} value={id} />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <NativeSelectField
                  label="Account"
                  required
                  error={errors.accountId?.message}
                  {...register('accountId')}
                >
                  <option value="">Select account</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </NativeSelectField>
                <Input
                  label="Start Date"
                  type="date"
                  required
                  error={errors.startDate?.message}
                  {...register('startDate')}
                />
                <Input label="End Date" type="date" {...register('endDate')} />
                <label className="flex items-center gap-2 text-sm text-secondary-700">
                  <input
                    type="checkbox"
                    {...register('isPrimary')}
                    className="accent-primary-600"
                  />
                  Primary counselor for this account
                </label>
              </div>
              <div className="mt-4 flex justify-end gap-3">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    resetForm({ providerId: id, isPrimary: false });
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting} loadingText="Saving...">
                  Add Assignment
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Assignments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Assignments ({assignments.length})</CardTitle>
        </CardHeader>
        {assignments.length === 0 ? (
          <CardContent>
            <p className="text-sm text-secondary-400">No service assignments yet.</p>
          </CardContent>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Primary</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">
                    {accountMap.get(a.accountId) ?? a.accountId.slice(0, 8) + '…'}
                  </TableCell>
                  <TableCell>{new Date(a.startDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    {a.endDate ? new Date(a.endDate).toLocaleDateString() : '—'}
                  </TableCell>
                  <TableCell>
                    {a.isPrimary && (
                      <Badge variant="success" size="sm">
                        Primary
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={a.isActive ? 'success' : 'secondary'} size="sm">
                      {a.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="xs"
                      disabled={deletingId === a.id}
                      onClick={() => handleDelete(a.id)}
                    >
                      {deletingId === a.id ? 'Removing...' : 'Remove'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <div className="flex justify-start">
        <Button variant="outline" asChild>
          <Link href={`/dashboard/providers/${id}`}>Back to Profile</Link>
        </Button>
      </div>
    </div>
  );
}
