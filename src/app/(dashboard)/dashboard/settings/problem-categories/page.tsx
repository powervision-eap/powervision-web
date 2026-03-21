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
import {
  problemCategoriesService,
  ProblemCategory,
  categorySetsService,
  CategorySet,
} from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';

const PAGE_SIZE = 20;

/** Auto-generate a stable code slug from a human name */
// Problem category codes use UPPER_SNAKE_CASE by convention (matches seed codes: ANXIETY, GEN_ANXIETY)
function generateCode(name: string): string {
  return name
    .toUpperCase()
    .trim()
    .replace(/[^A-Z0-9\s]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 20);
}

const CATEGORY_SET_BADGE: Record<string, BadgeProps['variant']> = {
  PERSONAL: 'info',
  WORK: 'warning',
  FAMILY: 'success',
  LEGAL_FIN: 'secondary',
  HEALTH: 'default',
  SUBSTANCE: 'danger',
  CRISIS: 'danger',
};

export default function ProblemCategoriesPage() {
  const { addToast } = useToast();
  const { formRef: dialogFormRef, onValidationError: onDialogValidationError } =
    useFormValidation();
  const [categories, setCategories] = useState<ProblemCategory[]>([]);
  const [categorySets, setCategorySets] = useState<CategorySet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProblemCategory | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategorySet, setSelectedCategorySet] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());

  // Form state
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formCategorySetId, setFormCategorySetId] = useState('');
  const [formParentCategoryId, setFormParentCategoryId] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formIsActive, setFormIsActive] = useState(true);
  const [dialogSubmitted, setDialogSubmitted] = useState(false);

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategorySet]);

  // ── Fetch ──────────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        const [categoriesRes, categorySetsRes] = await Promise.all([
          problemCategoriesService.list({ page: 1, limit: 500 }),
          categorySetsService.list({ page: 1, limit: 100 }),
        ]);
        if (!cancelled) {
          setCategories(categoriesRes.data.data);
          setCategorySets(categorySetsRes.data.data);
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

    const matches = (c: ProblemCategory) => {
      const matchesSearch = !term || c.name.toLowerCase().includes(term);
      const matchesCategorySet = !selectedCategorySet || c.categorySetId === selectedCategorySet;
      return matchesSearch && matchesCategorySet;
    };

    const allMains = categories
      .filter((c) => !c.parentCategoryId)
      .sort((a, b) => a.sequence - b.sequence || a.name.localeCompare(b.name));

    const knownMainIds = new Set(allMains.map((m) => m.id));

    const subsByParent = new Map<string, ProblemCategory[]>();
    for (const c of categories) {
      if (!c.parentCategoryId || !knownMainIds.has(c.parentCategoryId)) continue;
      const arr = subsByParent.get(c.parentCategoryId) ?? [];
      arr.push(c);
      subsByParent.set(c.parentCategoryId, arr);
    }
    for (const [key, subs] of subsByParent) {
      subsByParent.set(
        key,
        subs.sort((a, b) => a.sequence - b.sequence || a.name.localeCompare(b.name)),
      );
    }

    const resultMains: ProblemCategory[] = [];
    const resultSubMap = new Map<string, ProblemCategory[]>();

    for (const main of allMains) {
      const filteredSubs = (subsByParent.get(main.id) ?? []).filter(matches);
      if (matches(main) || filteredSubs.length > 0) {
        resultMains.push(main);
        resultSubMap.set(main.id, filteredSubs);
      }
    }

    return { mainRows: resultMains, subMap: resultSubMap };
  }, [categories, searchTerm, selectedCategorySet]);

  // ─── Pagination ───────────────────────────────────────────────────────────────

  const totalPages = Math.max(1, Math.ceil(mainRows.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedMains = mainRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const rangeStart = mainRows.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, mainRows.length);

  const mainIssuesForDropdown = useMemo(
    () =>
      categories
        .filter(
          (c) =>
            !c.parentCategoryId &&
            c.isActive &&
            c.id !== editingCategory?.id &&
            (!formCategorySetId || c.categorySetId === formCategorySetId),
        )
        .sort((a, b) => a.sequence - b.sequence || a.name.localeCompare(b.name)),
    [categories, editingCategory, formCategorySetId],
  );

  const isDuplicateName =
    formName.trim().length > 0 &&
    categories.some(
      (c) =>
        c.name.trim().toLowerCase() === formName.trim().toLowerCase() &&
        c.id !== editingCategory?.id,
    );

  const isFormValid = formName.trim().length > 0 && formCode.trim().length > 0 && !isDuplicateName;

  // Computed field errors — only shown after first dialog submit attempt
  const nameError =
    dialogSubmitted && !formName.trim()
      ? 'Name is required'
      : isDuplicateName
        ? 'A presenting problem with this name already exists.'
        : undefined;

  // ─── Dialog helpers ───────────────────────────────────────────────────────────

  const openDialog = (cat: ProblemCategory | null, preselectedParent?: string) => {
    setEditingCategory(cat);
    setFormName(cat?.name ?? '');
    setFormCode(cat?.code ?? '');
    setFormCategorySetId(cat?.categorySetId ?? '');
    setFormParentCategoryId(cat?.parentCategoryId ?? preselectedParent ?? '');
    setFormDescription(cat?.description ?? '');
    setFormIsActive(cat ? cat.isActive : true);
    setShowAddDialog(true);
  };

  const closeDialog = () => {
    setShowAddDialog(false);
    setEditingCategory(null);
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
      // For PATCH: always send required fields; for optional fields, send null only
      // when editing (to allow clearing), omit entirely on create if empty.
      const data: Partial<ProblemCategory> = {
        name: formName,
        ...(editingCategory ? {} : { code: formCode }),
        isActive: formIsActive,
      };
      if (formDescription || editingCategory) data.description = formDescription || null;
      if (formParentCategoryId || editingCategory)
        data.parentCategoryId = formParentCategoryId || null;
      if (formCategorySetId || editingCategory) data.categorySetId = formCategorySetId || null;
      if (editingCategory) {
        const res = await problemCategoriesService.update(editingCategory.id, data);
        setCategories((prev) => prev.map((c) => (c.id === editingCategory.id ? res.data.data : c)));
        addToast({ type: 'success', title: 'Updated', message: 'Presenting problem updated.' });
      } else {
        const res = await problemCategoriesService.create(data);
        setCategories((prev) => [...prev, res.data.data]);
        addToast({ type: 'success', title: 'Created', message: 'Presenting problem created.' });
      }
      closeDialog();
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Toggle active inline ───────────────────────────────────────────────
  const handleToggleActive = async (cat: ProblemCategory) => {
    if (togglingIds.has(cat.id)) return;
    const next = !cat.isActive;
    setTogglingIds((prev) => new Set(prev).add(cat.id));
    setCategories((prev) => prev.map((c) => (c.id === cat.id ? { ...c, isActive: next } : c)));
    try {
      await problemCategoriesService.update(cat.id, { isActive: next });
    } catch (err) {
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? cat : c)));
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(cat.id);
        return next;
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
        title="Presenting Problems"
        description="Manage presenting problems and sub-problems for EAP case intake"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Presenting Problems' },
        ]}
        actions={<Button onClick={() => openDialog(null)}>+ Add Presenting Problem</Button>}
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
        {categorySets.length > 0 && (
          <div className="w-full sm:max-w-xs">
            <NativeSelectField
              value={selectedCategorySet}
              onChange={(e) => setSelectedCategorySet(e.target.value)}
            >
              <option value="">All categories</option>
              {categorySets.map((cs) => (
                <option key={cs.id} value={cs.id}>
                  {cs.name}
                </option>
              ))}
            </NativeSelectField>
          </div>
        )}
      </div>

      {/* Table */}
      <Card className="border-2 border-secondary-100 bg-ivory">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-secondary-100 bg-secondary-50">
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Name</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Category</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Active</th>
                  <th className="px-4 py-3 text-right font-medium text-secondary-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedMains.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-secondary-500">
                      No presenting problems found.
                    </td>
                  </tr>
                ) : (
                  pagedMains.map((main) => {
                    const subs = subMap.get(main.id) ?? [];
                    return (
                      <Fragment key={main.id}>
                        {/* Primary issue row */}
                        <tr className="border-b border-secondary-100 hover:bg-secondary-50">
                          <td className="px-4 py-3 font-medium text-secondary-900">{main.name}</td>
                          <td className="px-4 py-3">
                            {main.categorySet ? (
                              <Badge
                                variant={CATEGORY_SET_BADGE[main.categorySet.code] ?? 'secondary'}
                              >
                                {main.categorySet.name}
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
                                + Sub-Problem
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => openDialog(main)}>
                                Edit
                              </Button>
                            </div>
                          </td>
                        </tr>

                        {/* Sub-issue rows */}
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
                              {sub.categorySet ? (
                                <Badge
                                  variant={CATEGORY_SET_BADGE[sub.categorySet.code] ?? 'secondary'}
                                >
                                  {sub.categorySet.name}
                                </Badge>
                              ) : (
                                <span className="text-secondary-400">—</span>
                              )}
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
                Showing {rangeStart}–{rangeEnd} of {mainRows.length} presenting problems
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
              {editingCategory
                ? 'Edit Presenting Problem'
                : formParentCategoryId
                  ? 'Add Sub-Problem'
                  : 'Add Presenting Problem'}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {editingCategory
                ? 'Edit the details of this presenting problem.'
                : formParentCategoryId
                  ? 'Add a sub-problem under the selected presenting problem.'
                  : 'Fill in the details to create a new presenting problem.'}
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
                if (!editingCategory) setFormCode(generateCode(e.target.value));
              }}
              error={nameError}
            />
            {editingCategory && <Input label="Code" value={formCode} readOnly disabled />}
            <NativeSelectField
              label="Type"
              value={formCategorySetId}
              onChange={(e) => {
                const nextSetId = e.target.value;
                setFormCategorySetId(nextSetId);
                // Clear parent if it no longer belongs to the newly selected type
                if (formParentCategoryId) {
                  const parent = categories.find((c) => c.id === formParentCategoryId);
                  if (parent && nextSetId && parent.categorySetId !== nextSetId) {
                    setFormParentCategoryId('');
                  }
                }
              }}
            >
              <option value="">Select type...</option>
              {categorySets.map((cs) => (
                <option key={cs.id} value={cs.id}>
                  {cs.name}
                </option>
              ))}
            </NativeSelectField>
            <NativeSelectField
              label="Parent Category"
              value={formParentCategoryId}
              onChange={(e) => setFormParentCategoryId(e.target.value)}
            >
              <option value="">None (top-level)</option>
              {mainIssuesForDropdown.map((m) => (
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
                {editingCategory ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
