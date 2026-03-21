'use client';

import { useState, useEffect, useCallback } from 'react';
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
  PhoneInput,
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

// ---------------------------------------------------------------------------
// PocFormFields — defined OUTSIDE the page component so React never treats it
// as a new component type across renders (avoids remounting / focus loss).
// Use `key={poc.id}` or `key="add"` at the call-site to force a remount when
// the editing target changes so that `defaultValue` / `defaultChecked` reset.
// ---------------------------------------------------------------------------

interface PocFormFieldsProps {
  poc?: AccountPoc;
  phone: string;
  onPhoneChange: (e164: string) => void;
  pocType: string;
  onPocTypeChange: (value: string) => void;
  onFirstNameChange: (v: string) => void;
  onLastNameChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  existingPrimaryName?: string;
  /** Field-level errors — only shown after a submit attempt */
  errors?: Record<string, string>;
}

function PocFormFields({
  poc,
  phone,
  onPhoneChange,
  pocType,
  onPocTypeChange,
  onFirstNameChange,
  onLastNameChange,
  onEmailChange,
  existingPrimaryName,
  errors = {},
}: PocFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Input
        label="First Name"
        name="firstName"
        placeholder="Jane"
        defaultValue={poc?.firstName ?? ''}
        onChange={(e) => onFirstNameChange(e.target.value)}
        error={errors.firstName}
        required
      />
      <Input
        label="Last Name"
        name="lastName"
        placeholder="Smith"
        defaultValue={poc?.lastName ?? ''}
        onChange={(e) => onLastNameChange(e.target.value)}
        error={errors.lastName}
        required
      />
      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="jane@company.com"
        defaultValue={poc?.email ?? ''}
        onChange={(e) => onEmailChange(e.target.value)}
        error={errors.email}
        required
      />
      <PhoneInput
        label="Phone"
        value={phone}
        onChange={onPhoneChange}
        hint="Provider's personal mobile number"
        error={errors.phone}
        required
      />
      <ReferenceSelect
        category="poc_type"
        label="POC Type"
        name="designation"
        value={pocType}
        onValueChange={onPocTypeChange}
        placeholder="Select POC type..."
        error={errors.pocType}
        required
      />
      <Input
        label="Department"
        name="department"
        placeholder="Human Resources"
        defaultValue={poc?.department ?? ''}
      />

      <div className="md:col-span-2">
        <Textarea
          label="Description"
          name="address"
          rows={2}
          placeholder="Brief description or notes about this contact..."
          defaultValue={poc?.address ?? ''}
        />
      </div>

      <div className="space-y-1.5 md:col-span-2">
        <Checkbox
          name="isPrimary"
          label="Mark as primary HR contact for this account"
          defaultChecked={poc?.isPrimary ?? false}
          size="sm"
        />
        {existingPrimaryName && (
          <p className="pl-1 text-xs text-amber-600">
            ⚠ <strong>{existingPrimaryName}</strong> is currently the primary contact. Checking this
            will remove their primary status.
          </p>
        )}
      </div>

      <div className="md:col-span-2">
        <CheckboxGroup label="Authorizations">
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
            <Checkbox
              key={name}
              name={name}
              label={label}
              defaultChecked={poc?.authorizations?.includes(key) ?? false}
              size="sm"
            />
          ))}
        </CheckboxGroup>
      </div>
    </div>
  );
}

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

  const [account, setAccount] = useState<Account | null>(null);
  const [pocs, setPocs] = useState<AccountPoc[]>([]);
  const [pocTypes, setPocTypes] = useState<ReferenceItem[]>([]);
  const [showAddPOC, setShowAddPOC] = useState(false);
  const [editingPoc, setEditingPoc] = useState<AccountPoc | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Phone (E.164) — controlled so PhoneInput can be validated
  const [addPhone, setAddPhone] = useState('');
  const [editPhone, setEditPhone] = useState('');

  // Required-field tracking for the Add form
  const [addFirstName, setAddFirstName] = useState('');
  const [addLastName, setAddLastName] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addPocType, setAddPocType] = useState('');

  // Required-field tracking for the Edit form
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPocType, setEditPocType] = useState('');

  // Track whether the user has attempted to submit (shows inline errors)
  const [addSubmitted, setAddSubmitted] = useState(false);
  const [editSubmitted, setEditSubmitted] = useState(false);

  // Derived submit-button guards
  const isAddFormValid =
    addFirstName.trim() !== '' &&
    addLastName.trim() !== '' &&
    addEmail.trim() !== '' &&
    addPhone.length > 0 &&
    addPocType !== '';

  const isEditFormValid =
    editFirstName.trim() !== '' &&
    editLastName.trim() !== '' &&
    editEmail.trim() !== '' &&
    editPhone.length > 0 &&
    editPocType !== '';

  // Sync edit-form state when the editing target changes
  useEffect(() => {
    if (editingPoc) {
      setEditPhone(editingPoc.phone ?? '');
      setEditPocType(editingPoc.designation ?? '');
      setEditFirstName(editingPoc.firstName ?? '');
      setEditLastName(editingPoc.lastName ?? '');
      setEditEmail(editingPoc.email ?? '');
    } else {
      setEditPhone('');
      setEditPocType('');
      setEditFirstName('');
      setEditLastName('');
      setEditEmail('');
    }
  }, [editingPoc]);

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

  // Resolves a stored designation value → human-readable label.
  // Falls back to the raw value so pre-existing free-text designations still display.
  const getPocTypeLabel = useCallback(
    (value: string) => pocTypes.find((t) => t.value === value)?.label ?? value,
    [pocTypes],
  );

  const resetAddForm = () => {
    setAddFirstName('');
    setAddLastName('');
    setAddEmail('');
    setAddPocType('');
    setAddPhone('');
    setAddSubmitted(false);
  };

  // Build error maps for inline field errors (only shown after submit attempt)
  const addErrors: Record<string, string> = addSubmitted
    ? {
        ...(addFirstName.trim() === '' && { firstName: 'First name is required' }),
        ...(addLastName.trim() === '' && { lastName: 'Last name is required' }),
        ...(addEmail.trim() === '' && { email: 'Email is required' }),
        ...(addPhone.length === 0 && { phone: 'Phone number is required' }),
        ...(addPocType === '' && { pocType: 'POC type is required' }),
      }
    : {};

  const editErrors: Record<string, string> = editSubmitted
    ? {
        ...(editFirstName.trim() === '' && { firstName: 'First name is required' }),
        ...(editLastName.trim() === '' && { lastName: 'Last name is required' }),
        ...(editEmail.trim() === '' && { email: 'Email is required' }),
        ...(editPhone.length === 0 && { phone: 'Phone number is required' }),
        ...(editPocType === '' && { pocType: 'POC type is required' }),
      }
    : {};

  const handleAddPoc = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAddSubmitted(true);
    if (!isAddFormValid) {
      onAddPocValidationError();
      return;
    }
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
        phone: addPhone,
        designation: addPocType,
        jobTitle: undefined,
        contactLevel: null,
        department: (formData.get('department') as string) || null,
        address: (formData.get('address') as string) || null,
        authorizations: authorizations.length > 0 ? authorizations : null,
        isPrimary: formData.get('isPrimary') === 'on',
      });
      const newPoc = response.data.data;
      if (newPoc.isPrimary) {
        setPocs((prev) => [...prev.map((p) => ({ ...p, isPrimary: false })), newPoc]);
      } else {
        setPocs((prev) => [...prev, newPoc]);
      }
      setShowAddPOC(false);
      resetAddForm();
      (e.target as HTMLFormElement).reset();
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

  const handleEditPoc = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPoc) return;
    setEditSubmitted(true);
    if (!isEditFormValid) {
      onEditPocValidationError();
      return;
    }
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
        phone: editPhone,
        designation: editPocType,
        jobTitle: undefined,
        contactLevel: null,
        department: (formData.get('department') as string) || null,
        address: (formData.get('address') as string) || null,
        authorizations: authorizations.length > 0 ? authorizations : null,
        isPrimary: formData.get('isPrimary') === 'on',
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
      setEditSubmitted(false);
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
        }
      />

      {/* ── Add POC Form ── */}
      {showAddPOC && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Point of Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <form ref={addPocFormRef} noValidate onSubmit={handleAddPoc}>
              <PocFormFields
                key="add-poc-form"
                phone={addPhone}
                onPhoneChange={setAddPhone}
                pocType={addPocType}
                onPocTypeChange={setAddPocType}
                onFirstNameChange={setAddFirstName}
                onLastNameChange={setAddLastName}
                onEmailChange={setAddEmail}
                existingPrimaryName={existingPrimaryName}
                errors={addErrors}
              />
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
                onClick={() => {
                  setEditingPoc(null);
                  setEditSubmitted(false);
                }}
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
            <form ref={editPocFormRef} noValidate onSubmit={handleEditPoc}>
              <PocFormFields
                key={editingPoc.id}
                poc={editingPoc}
                phone={editPhone}
                onPhoneChange={setEditPhone}
                pocType={editPocType}
                onPocTypeChange={setEditPocType}
                onFirstNameChange={setEditFirstName}
                onLastNameChange={setEditLastName}
                onEmailChange={setEditEmail}
                existingPrimaryName={existingPrimaryName}
                errors={editErrors}
              />
              <div className="mt-6 flex justify-end gap-3">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    setEditingPoc(null);
                    setEditSubmitted(false);
                  }}
                >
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
                          <Badge variant={poc.isActive ? 'success' : 'secondary'}>
                            {poc.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                          {poc.isPrimary && <Badge variant="info">Primary</Badge>}
                        </div>
                        {/* Resolve designation value → label; falls back to raw string */}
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
