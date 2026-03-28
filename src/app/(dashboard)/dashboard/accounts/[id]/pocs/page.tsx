'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
  PhoneInput,
  NativeSelectField,
  ReferenceSelect,
  Checkbox,
  CheckboxGroup,
} from '@/components/ui';
import { formatMobile, e164ToLocal } from '@/components/ui';
import {
  accountsService,
  referenceDataService,
  Account,
  AccountPoc,
  ReferenceItem,
} from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useModulePermissions } from '@/hooks/usePermission';
import { pocFormSchema, type PocFormData } from '@/lib/validators/poc-schemas';

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function AccountPOCsPage() {
  const params = useParams();
  const accountId = params.id as string;
  const { addToast } = useToast();
  const { formRef: addPocFormRef, onValidationError: onAddPocValidationError } =
    useFormValidation();
  const { formRef: editPocFormRef, onValidationError: onEditPocValidationError } =
    useFormValidation();
  const { canCreate, canUpdate, canDelete } = useModulePermissions('account_management');

  const [account, setAccount] = useState<Account | null>(null);
  const [pocs, setPocs] = useState<AccountPoc[]>([]);
  const [pocTypes, setPocTypes] = useState<ReferenceItem[]>([]);
  const [showAddPOC, setShowAddPOC] = useState(false);
  const [editingPoc, setEditingPoc] = useState<AccountPoc | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendingPocId, setResendingPocId] = useState<string | null>(null);
  const [resendCooldowns, setResendCooldowns] = useState<Record<string, number>>({});

  // Add POC form — RHF
  const {
    register: registerAdd,
    handleSubmit: handleSubmitAdd,
    control: addControl,
    reset: resetAdd,
    formState: { errors: addErrors },
  } = useForm<PocFormData>({
    resolver: zodResolver(pocFormSchema),
    mode: 'onTouched',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      designation: '',
      department: '',
      address: '',
      isPrimary: false,
      authorizations: [],
    },
  });

  // Edit POC form — separate RHF instance
  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    control: editControl,
    reset: resetEdit,
    formState: { errors: editErrors },
  } = useForm<PocFormData>({
    resolver: zodResolver(pocFormSchema),
    mode: 'onTouched',
  });

  // Sync edit-form state when the editing target changes
  useEffect(() => {
    if (editingPoc) {
      resetEdit({
        firstName: editingPoc.firstName ?? '',
        lastName: editingPoc.lastName ?? '',
        email: editingPoc.email ?? '',
        phone: editingPoc.phone ?? '',
        designation: editingPoc.designation ?? '',
        department: editingPoc.department ?? '',
        address: editingPoc.address ?? '',
        isPrimary: editingPoc.isPrimary ?? false,
        authorizations: editingPoc.authorizations ?? [],
        status: editingPoc.status ?? 'pending',
      });
    } else {
      resetEdit();
    }
  }, [editingPoc, resetEdit]);

  // Fetch account, POCs, and poc_type reference items in parallel
  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [accountRes, pocsRes, pocTypesRes] = await Promise.all([
          accountsService.getById(accountId),
          accountsService.getPocs(accountId),
          referenceDataService.getByCategory('poc_type'),
        ]);
        if (!cancelled) {
          setAccount(accountRes.data.data);
          setPocs(pocsRes.data.data);
          setPocTypes(pocTypesRes.data.data);
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [accountId]);

  // Tick down resend cooldowns every second
  useEffect(() => {
    const hasActive = Object.values(resendCooldowns).some((v) => v > 0);
    if (!hasActive) return;
    const timer = setInterval(() => {
      setResendCooldowns((prev) => {
        const next: Record<string, number> = {};
        for (const [k, v] of Object.entries(prev)) {
          if (v > 1) next[k] = v - 1;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldowns]);

  const handleResendPocInvite = async (pocId: string) => {
    if ((resendCooldowns[pocId] ?? 0) > 0) return;
    setResendingPocId(pocId);
    try {
      await accountsService.sendPocCredentials(accountId, pocId);
      setResendCooldowns((prev) => ({ ...prev, [pocId]: 60 }));
      addToast({
        type: 'success',
        title: 'Invite resent',
        message: 'A new welcome email with temporary credentials has been sent.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setResendingPocId(null);
    }
  };

  const getPocTypeLabel = useCallback(
    (value: string) => pocTypes.find((t) => t.value === value)?.label ?? value,
    [pocTypes],
  );

  const resetAddForm = () => {
    resetAdd({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      designation: '',
      department: '',
      address: '',
      isPrimary: false,
      authorizations: [],
    });
  };

  const onAddPoc = async (data: PocFormData) => {
    setIsSubmitting(true);
    try {
      const response = await accountsService.createPoc(accountId, {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        designation: data.designation,
        jobTitle: undefined,
        contactLevel: null,
        department: data.department || null,
        address: data.address || null,
        authorizations:
          data.authorizations && data.authorizations.length > 0 ? data.authorizations : null,
        isPrimary: data.isPrimary ?? false,
      });
      const newPoc = response.data.data;
      if (newPoc.isPrimary) {
        setPocs((prev) => [...prev.map((p) => ({ ...p, isPrimary: false })), newPoc]);
      } else {
        setPocs((prev) => [...prev, newPoc]);
      }
      setShowAddPOC(false);
      resetAddForm();
      addToast({
        type: 'success',
        title: 'POC invited',
        message: 'A user account has been created and a temporary password sent to their email.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onEditPoc = async (data: PocFormData) => {
    if (!editingPoc) return;
    setIsSubmitting(true);
    try {
      const res = await accountsService.updatePoc(accountId, editingPoc.id, {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        designation: data.designation,
        jobTitle: undefined,
        contactLevel: null,
        department: data.department || null,
        address: data.address || null,
        authorizations:
          data.authorizations && data.authorizations.length > 0 ? data.authorizations : null,
        isPrimary: data.isPrimary ?? false,
        status: data.status,
      });
      const updatedPoc = res.data.data;
      if (updatedPoc.isPrimary) {
        setPocs((prev) =>
          prev.map((p) => (p.id === editingPoc.id ? updatedPoc : { ...p, isPrimary: false })),
        );
      } else {
        setPocs((prev) => prev.map((p) => (p.id === editingPoc.id ? updatedPoc : p)));
      }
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
  const existingPrimary = pocs.find((p) => p.isPrimary && p.id !== editingPoc?.id);
  const existingPrimaryName = existingPrimary
    ? `${existingPrimary.firstName} ${existingPrimary.lastName}`
    : undefined;

  const AUTHORIZATION_OPTIONS = [
    { key: 'booking', name: 'auth_booking', label: 'Booking Management' },
    { key: 'reports', name: 'auth_reports', label: 'Reports Access' },
    { key: 'billing', name: 'auth_billing', label: 'Billing & Invoices' },
    { key: 'employee_management', name: 'auth_employee_management', label: 'Employee Management' },
  ];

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
          canCreate ? (
            <Button
              size="sm"
              onClick={() => {
                if (!showAddPOC) resetAddForm();
                setShowAddPOC((v) => !v);
              }}
            >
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
          ) : undefined
        }
      />

      {/* ── Add POC Form ── */}
      {showAddPOC && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Point of Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              ref={addPocFormRef}
              noValidate
              onSubmit={handleSubmitAdd(onAddPoc, onAddPocValidationError)}
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  label="First Name"
                  placeholder="Jane"
                  required
                  {...registerAdd('firstName')}
                  error={addErrors.firstName?.message}
                />
                <Input
                  label="Last Name"
                  placeholder="Smith"
                  required
                  {...registerAdd('lastName')}
                  error={addErrors.lastName?.message}
                />
                <Input
                  label="Email"
                  type="email"
                  placeholder="jane@company.com"
                  required
                  {...registerAdd('email')}
                  error={addErrors.email?.message}
                />
                <Controller
                  control={addControl}
                  name="phone"
                  render={({ field }) => (
                    <PhoneInput
                      label="Phone"
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      hint="Provider's personal mobile number"
                      error={addErrors.phone?.message}
                      required
                    />
                  )}
                />
                <Controller
                  control={addControl}
                  name="designation"
                  render={({ field }) => (
                    <ReferenceSelect
                      category="poc_type"
                      label="POC Type"
                      value={field.value ?? ''}
                      onValueChange={field.onChange}
                      placeholder="Select POC type..."
                      error={addErrors.designation?.message}
                      required
                    />
                  )}
                />
                <Input
                  label="Department"
                  placeholder="Human Resources"
                  {...registerAdd('department')}
                />
                <div className="md:col-span-2">
                  <Textarea
                    label="Description"
                    rows={2}
                    placeholder="Brief description or notes about this contact..."
                    {...registerAdd('address')}
                  />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <Controller
                    control={addControl}
                    name="isPrimary"
                    render={({ field }) => (
                      <Checkbox
                        label="Mark as primary HR contact for this account"
                        checked={field.value ?? false}
                        onCheckedChange={(checked) => field.onChange(checked === true)}
                        size="sm"
                      />
                    )}
                  />
                  {existingPrimaryName && (
                    <p className="pl-1 text-xs text-amber-600">
                      ⚠ <strong>{existingPrimaryName}</strong> is currently the primary contact.
                      Checking this will remove their primary status.
                    </p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <CheckboxGroup label="Authorizations">
                    <Controller
                      control={addControl}
                      name="authorizations"
                      render={({ field }) => (
                        <>
                          {AUTHORIZATION_OPTIONS.map(({ key, label }) => (
                            <Checkbox
                              key={key}
                              label={label}
                              checked={(field.value ?? []).includes(key)}
                              onCheckedChange={(checked) => {
                                const current = field.value ?? [];
                                if (checked) {
                                  field.onChange([...current, key]);
                                } else {
                                  field.onChange(current.filter((a) => a !== key));
                                }
                              }}
                              size="sm"
                            />
                          ))}
                        </>
                      )}
                    />
                  </CheckboxGroup>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    setShowAddPOC(false);
                    resetAddForm();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting} loadingText="Sending...">
                  Send Invitation
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* ── Edit POC Form ── */}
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
            <form
              ref={editPocFormRef}
              noValidate
              onSubmit={handleSubmitEdit(onEditPoc, onEditPocValidationError)}
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  label="First Name"
                  placeholder="Jane"
                  required
                  {...registerEdit('firstName')}
                  error={editErrors.firstName?.message}
                />
                <Input
                  label="Last Name"
                  placeholder="Smith"
                  required
                  {...registerEdit('lastName')}
                  error={editErrors.lastName?.message}
                />
                <Input
                  label="Email"
                  type="email"
                  required
                  {...registerEdit('email')}
                  error={editErrors.email?.message}
                />
                <Controller
                  control={editControl}
                  name="phone"
                  render={({ field }) => (
                    <PhoneInput
                      label="Phone"
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      hint="Provider's personal mobile number"
                      error={editErrors.phone?.message}
                      required
                    />
                  )}
                />
                <Controller
                  control={editControl}
                  name="designation"
                  render={({ field }) => (
                    <ReferenceSelect
                      category="poc_type"
                      label="POC Type"
                      value={field.value ?? ''}
                      onValueChange={field.onChange}
                      placeholder="Select POC type..."
                      error={editErrors.designation?.message}
                      required
                    />
                  )}
                />
                <Input
                  label="Department"
                  placeholder="Human Resources"
                  {...registerEdit('department')}
                />
                <NativeSelectField label="Status" {...registerEdit('status')}>
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </NativeSelectField>
                <div className="md:col-span-2">
                  <Textarea
                    label="Description"
                    rows={2}
                    placeholder="Brief description or notes about this contact..."
                    {...registerEdit('address')}
                  />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <Controller
                    control={editControl}
                    name="isPrimary"
                    render={({ field }) => (
                      <Checkbox
                        label="Mark as primary HR contact for this account"
                        checked={field.value ?? false}
                        onCheckedChange={(checked) => field.onChange(checked === true)}
                        size="sm"
                      />
                    )}
                  />
                  {existingPrimaryName && (
                    <p className="pl-1 text-xs text-amber-600">
                      ⚠ <strong>{existingPrimaryName}</strong> is currently the primary contact.
                    </p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <CheckboxGroup label="Authorizations">
                    <Controller
                      control={editControl}
                      name="authorizations"
                      render={({ field }) => (
                        <>
                          {AUTHORIZATION_OPTIONS.map(({ key, label }) => (
                            <Checkbox
                              key={key}
                              label={label}
                              checked={(field.value ?? []).includes(key)}
                              onCheckedChange={(checked) => {
                                const current = field.value ?? [];
                                if (checked) {
                                  field.onChange([...current, key]);
                                } else {
                                  field.onChange(current.filter((a) => a !== key));
                                }
                              }}
                              size="sm"
                            />
                          ))}
                        </>
                      )}
                    />
                  </CheckboxGroup>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="outline" type="button" onClick={() => setEditingPoc(null)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting} loadingText="Saving...">
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* ── POC List ── */}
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
                          <Badge
                            variant={
                              poc.status === 'active'
                                ? 'success'
                                : poc.status === 'pending'
                                  ? 'warning'
                                  : 'secondary'
                            }
                          >
                            {poc.status || (poc.isActive ? 'active' : 'inactive')}
                          </Badge>
                          {poc.isPrimary && <Badge variant="info">Primary</Badge>}
                        </div>
                        <p className="text-sm text-secondary-500">
                          {poc.designation ? getPocTypeLabel(poc.designation) : 'N/A'}
                        </p>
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
                              <span className="font-medium">Phone:</span>{' '}
                              <a
                                href={`tel:${poc.phone}`}
                                className="text-primary-600 hover:underline"
                              >
                                +63 {formatMobile(e164ToLocal(poc.phone))}
                              </a>
                            </div>
                          )}
                          {poc.department && (
                            <div>
                              <span className="font-medium">Dept:</span> {poc.department}
                            </div>
                          )}
                          {poc.address && (
                            <div className="col-span-2">
                              <span className="font-medium">Description:</span> {poc.address}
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
                    <div className="flex items-center gap-2">
                      {poc.status === 'pending' && poc.email && canUpdate && (
                        <Button
                          variant="outline"
                          size="xs"
                          disabled={resendingPocId === poc.id || (resendCooldowns[poc.id] ?? 0) > 0}
                          onClick={() => void handleResendPocInvite(poc.id)}
                        >
                          {resendingPocId === poc.id
                            ? 'Sending...'
                            : (resendCooldowns[poc.id] ?? 0) > 0
                              ? `Resend in ${resendCooldowns[poc.id]}s`
                              : 'Resend Invite'}
                        </Button>
                      )}
                      {canUpdate && (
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
                      )}
                      {canDelete && (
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
                      )}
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
