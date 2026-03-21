'use client';

import { useState, useEffect, useMemo, Fragment } from 'react';
import {
  Card,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Input,
  Textarea,
  NativeSelectField,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Checkbox,
  SkeletonTableRow,
} from '@/components/ui';
import type { BadgeProps } from '@/components/ui';
import { sourceTriggersService, SourceTrigger } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';

const PAGE_SIZE = 20;

/** Auto-generate a stable code slug from a human name */
// Source/trigger codes use UPPER_SNAKE_CASE by convention (matches seed codes: ST_WORK, STW_ADJUSTMENT)
function generateCode(name: string): string {
  return name
    .toUpperCase()
    .trim()
    .replace(/[^A-Z0-9\s]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 20);
}

const TYPE_BADGE: Record<string, BadgeProps['variant']> = {
  work: 'warning',
  partner: 'info',
  family: 'success',
  personal: 'secondary',
  no_show: 'default',
};

const TYPE_LABEL: Record<string, string> = {
  work: 'Work Related',
  partner: 'Partner Related',
  family: 'Family Related',
  personal: 'Personal Related',
  no_show: 'No Show',
};

const TYPE_OPTIONS = [
  { value: 'work', label: 'Work Related' },
  { value: 'partner', label: 'Partner Related' },
  { value: 'family', label: 'Family Related' },
  { value: 'personal', label: 'Personal Related' },
  { value: 'no_show', label: 'No Show' },
];

export default function SourceTriggersPage() {
  const { addToast } = useToast();
  const { formRef: dialogFormRef, onValidationError: onDialogValidationError } =
    useFormValidation();
  const [triggers, setTriggers] = useState<SourceTrigger[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingTrigger, setEditingTrigger] = useState<SourceTrigger | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());

  // Form state
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formType, setFormType] = useState('');
  const [formParentTriggerId, setFormParentTriggerId] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formIsActive, setFormIsActive] = useState(true);
  const [dialogSubmitted, setDialogSubmitted] = useState(false);

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedType]);

  // ── Fetch ──────────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        const res = await sourceTriggersService.list({ page: 1, limit: 500 });
        if (!cancelled) {
          setTriggers(res.data.data);
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  // ─── Derived data ─────────────────────────────────────────────────────────────

  const { mainRows, subMap } = useMemo(() => {
    const term = searchTerm.toLowerCase();

    const matches = (t: SourceTrigger) => {
      const matchesSearch = !term || t.name.toLowerCase().includes(term);
      const matchesType = !selectedType || t.type === selectedType;
      return matchesSearch && matchesType;
    };

    const allMains = triggers
      .filter((t) => !t.parentTriggerId)
      .sort((a, b) => a.sequence - b.sequence || a.name.localeCompare(b.name));

    const knownMainIds = new Set(allMains.map((m) => m.id));

    const subsByParent = new Map<string, SourceTrigger[]>();
    for (const t of triggers) {
      if (!t.parentTriggerId || !knownMainIds.has(t.parentTriggerId)) continue;
      const arr = subsByParent.get(t.parentTriggerId) ?? [];
      arr.push(t);
      subsByParent.set(t.parentTriggerId, arr);
    }
    for (const [key, subs] of subsByParent) {
      subsByParent.set(
        key,
        subs.sort((a, b) => a.sequence - b.sequence || a.name.localeCompare(b.name)),
      );
    }

    const resultMains: SourceTrigger[] = [];
    const resultSubMap = new Map<string, SourceTrigger[]>();

    for (const main of allMains) {
      const filteredSubs = (subsByParent.get(main.id) ?? []).filter(
        (s) => !term || s.name.toLowerCase().includes(term),
      );
      if (matches(main) || filteredSubs.length > 0) {
        resultMains.push(main);
        resultSubMap.set(main.id, filteredSubs);
      }
    }

    return { mainRows: resultMains, subMap: resultSubMap };
  }, [triggers, searchTerm, selectedType]);

  // ─── Pagination ───────────────────────────────────────────────────────────────

  const totalPages = Math.max(1, Math.ceil(mainRows.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedMains = mainRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const rangeStart = mainRows.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, mainRows.length);

  const mainTriggersForDropdown = useMemo(
    () =>
      triggers
        .filter((t) => !t.parentTriggerId && t.isActive && t.id !== editingTrigger?.id)
        .sort((a, b) => a.sequence - b.sequence || a.name.localeCompare(b.name)),
    [triggers, editingTrigger],
  );

  const isDuplicateName =
    formName.trim().length > 0 &&
    triggers.some(
      (t) =>
        t.name.trim().toLowerCase() === formName.trim().toLowerCase() &&
        t.id !== editingTrigger?.id,
    );

  const isFormValid = formName.trim().length > 0 && formCode.trim().length > 0 && !isDuplicateName;

  // Computed field errors — only shown after first dialog submit attempt
  const nameError =
    dialogSubmitted && !formName.trim()
      ? 'Name is required'
      : isDuplicateName
        ? 'A source/trigger with this name already exists.'
        : undefined;

  // ─── Dialog helpers ───────────────────────────────────────────────────────────

  const openDialog = (trig: SourceTrigger | null, preselectedParent?: string) => {
    setEditingTrigger(trig);
    setFormName(trig?.name ?? '');
    setFormCode(trig?.code ?? '');
    setFormType(trig?.type ?? '');
    setFormParentTriggerId(trig?.parentTriggerId ?? preselectedParent ?? '');
    setFormDescription(trig?.description ?? '');
    setFormIsActive(trig ? trig.isActive : true);
    setShowAddDialog(true);
  };

  const closeDialog = () => {
    setShowAddDialog(false);
    setEditingTrigger(null);
    setDialogSubmitted(false);
  };

  // ── Submit ─────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setDialogSubmitted(true);
    if (!isFormValid) {
      onDialogValidationError();
      return;
    }
    setIsSubmitting(true);
    try {
      const data: Partial<SourceTrigger> = {
        name: formName,
        ...(editingTrigger ? {} : { code: formCode }),
        isActive: formIsActive,
      };
      if (formDescription || editingTrigger) data.description = formDescription || null;
      if (formParentTriggerId || editingTrigger) data.parentTriggerId = formParentTriggerId || null;
      if (formType || editingTrigger) data.type = formType || null;
      if (editingTrigger) {
        const res = await sourceTriggersService.update(editingTrigger.id, data);
        setTriggers((prev) => prev.map((t) => (t.id === editingTrigger.id ? res.data.data : t)));
        addToast({ type: 'success', title: 'Updated', message: 'Source/trigger updated.' });
      } else {
        const res = await sourceTriggersService.create(data);
        setTriggers((prev) => [...prev, res.data.data]);
        addToast({ type: 'success', title: 'Created', message: 'Source/trigger created.' });
      }
      closeDialog();
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Toggle active inline ───────────────────────────────────────────────
  const handleToggleActive = async (trig: SourceTrigger) => {
    if (togglingIds.has(trig.id)) return;
    const next = !trig.isActive;
    setTogglingIds((prev) => new Set(prev).add(trig.id));
    setTriggers((prev) => prev.map((t) => (t.id === trig.id ? { ...t, isActive: next } : t)));
    try {
      await sourceTriggersService.update(trig.id, { isActive: next });
    } catch (err) {
      setTriggers((prev) => prev.map((t) => (t.id === trig.id ? trig : t)));
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setTogglingIds((prev) => {
        const updatedSet = new Set(prev);
        updatedSet.delete(trig.id);
        return updatedSet;
      });
    }
  };

  // ─── Loading / Error states ───────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-52 animate-pulse rounded-xl bg-secondary-200" />
          <div className="h-10 w-36 animate-pulse rounded-xl bg-secondary-200" />
        </div>
        <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
          <table className="w-full">
            <tbody>
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonTableRow key={i} cols={4} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-auburn">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      <PageHeader
        title="Source/Trigger of Problems"
        description="Manage source/trigger categories for EAP case intake"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Source/Trigger of Problems' },
        ]}
        actions={<Button onClick={() => openDialog(null)}>+ Add Source/Trigger</Button>}
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="w-full sm:max-w-xs">
          <Input
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-full sm:max-w-xs">
          <NativeSelectField value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
            <option value="">All types</option>
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </NativeSelectField>
        </div>
      </div>

      {/* Table */}
      <Card className="border-2 border-secondary-100 bg-ivory">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-secondary-100 bg-secondary-50">
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Name</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Type</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Active</th>
                  <th className="px-4 py-3 text-right font-medium text-secondary-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedMains.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-secondary-500">
                      No source/trigger categories found.
                    </td>
                  </tr>
                ) : (
                  pagedMains.map((main) => {
                    const subs = subMap.get(main.id) ?? [];
                    return (
                      <Fragment key={main.id}>
                        {/* Main trigger row */}
                        <tr className="border-b border-secondary-100 hover:bg-secondary-50">
                          <td className="px-4 py-3 font-medium text-secondary-900">{main.name}</td>
                          <td className="px-4 py-3">
                            {main.type ? (
                              <Badge variant={TYPE_BADGE[main.type] ?? 'secondary'}>
                                {TYPE_LABEL[main.type] ?? main.type}
                              </Badge>
                            ) : (
                              <span className="text-secondary-400">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <Checkbox
                              variant="success"
                              size="sm"
                              checked={main.isActive}
                              disabled={togglingIds.has(main.id)}
                              onCheckedChange={() => void handleToggleActive(main)}
                              aria-label={main.isActive ? 'Active' : 'Inactive'}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openDialog(null, main.id)}
                              >
                                + Sub-Option
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => openDialog(main)}>
                                Edit
                              </Button>
                            </div>
                          </td>
                        </tr>

                        {/* Sub-option rows */}
                        {subs.map((sub) => (
                          <tr
                            key={sub.id}
                            className="border-b border-secondary-100 hover:bg-secondary-50"
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3 pl-5">
                                <div className="h-4 w-px shrink-0 bg-secondary-300" />
                                <span className="text-secondary-700">{sub.name}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-secondary-400">—</span>
                            </td>
                            <td className="px-4 py-3">
                              <Checkbox
                                variant="success"
                                size="sm"
                                checked={sub.isActive}
                                disabled={togglingIds.has(sub.id)}
                                onCheckedChange={() => void handleToggleActive(sub)}
                                aria-label={sub.isActive ? 'Active' : 'Inactive'}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Button variant="outline" size="sm" onClick={() => openDialog(sub)}>
                                Edit
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {mainRows.length > PAGE_SIZE && (
            <div className="flex items-center justify-between border-t border-secondary-100 px-4 py-3">
              <p className="text-sm text-secondary-500">
                Showing {rangeStart}–{rangeEnd} of {mainRows.length} source/trigger categories
              </p>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                >
                  Previous
                </Button>
                <span className="min-w-[80px] text-center text-sm text-secondary-600">
                  Page {safePage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Dialog */}
      <Dialog
        open={showAddDialog}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
      >
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>
              {editingTrigger
                ? 'Edit Source/Trigger'
                : formParentTriggerId
                  ? 'Add Sub-Option'
                  : 'Add Source/Trigger'}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {editingTrigger
                ? 'Edit the details of this source/trigger category.'
                : formParentTriggerId
                  ? 'Add a sub-option under the selected source/trigger category.'
                  : 'Fill in the details to create a new source/trigger category.'}
            </DialogDescription>
          </DialogHeader>
          <form
            ref={dialogFormRef}
            noValidate
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-4"
          >
            <Input
              label="Name"
              required
              maxLength={100}
              value={formName}
              onChange={(e) => {
                setFormName(e.target.value);
                if (!editingTrigger) setFormCode(generateCode(e.target.value));
              }}
              error={nameError}
            />
            {editingTrigger && <Input label="Code" value={formCode} readOnly disabled />}
            {!formParentTriggerId && (
              <NativeSelectField
                label="Type"
                value={formType}
                onChange={(e) => setFormType(e.target.value)}
              >
                <option value="">Select type...</option>
                {TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </NativeSelectField>
            )}
            <NativeSelectField
              label="Parent Trigger"
              value={formParentTriggerId}
              onChange={(e) => setFormParentTriggerId(e.target.value)}
            >
              <option value="">None (top-level)</option>
              {mainTriggersForDropdown.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </NativeSelectField>
            <Textarea
              label="Description"
              maxLength={500}
              rows={3}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
            />
            <Checkbox
              label="Active"
              checked={formIsActive}
              onCheckedChange={(checked) => setFormIsActive(checked === true)}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting} loadingText="Saving...">
                {editingTrigger ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
