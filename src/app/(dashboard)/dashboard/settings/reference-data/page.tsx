'use client';

import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Input,
  NativeSelectField,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Checkbox,
} from '@/components/ui';
import { referenceDataService, ReferenceItem } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useModulePermissions } from '@/hooks/usePermission';
import {
  referenceItemSchema,
  type ReferenceItemFormData,
} from '@/lib/validators/reference-data-schemas';

const PAGE_SIZE = 20;

function formatCategoryLabel(category: string): string {
  return category
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function toSnakeCase(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s_]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_{2,}/g, '_')
    .replace(/^_+|_+$/g, '');
}

export default function ReferenceDataPage() {
  const { addToast } = useToast();
  const { canCreate, canUpdate, canDelete } = useModulePermissions('settings_management');
  const { formRef: dialogFormRef, onValidationError: onDialogValidationError } =
    useFormValidation();

  const [items, setItems] = useState<ReferenceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<ReferenceItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // RHF form for add/edit dialog
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors: formErrors },
  } = useForm<ReferenceItemFormData>({
    resolver: zodResolver(referenceItemSchema),
    mode: 'onTouched',
    defaultValues: { categoryName: '', label: '', isActive: true },
  });

  const watchedCategoryName = watch('categoryName');
  const watchedIsActive = watch('isActive');
  const derivedCategory = toSnakeCase(watchedCategoryName ?? '');
  const derivedValue = toSnakeCase(watch('label') ?? '');

  const dynamicCategories = useMemo(
    () =>
      [...new Set(items.map((i) => i.category))]
        .sort()
        .map((cat) => ({ value: cat, label: formatCategoryLabel(cat) })),
    [items],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        const res = await referenceDataService.list({ page: 1, limit: 500 });
        if (!cancelled) setItems(res.data.data);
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

  const openDialog = (item: ReferenceItem | null) => {
    setEditingItem(item);
    reset({
      categoryName: item ? formatCategoryLabel(item.category) : '',
      label: item?.label ?? '',
      isActive: item ? item.isActive : true,
    });
    setShowDialog(true);
  };

  const closeDialog = () => {
    setShowDialog(false);
    setEditingItem(null);
    reset();
  };

  const onSubmit = async (data: ReferenceItemFormData) => {
    setIsSubmitting(true);
    try {
      if (editingItem) {
        const res = await referenceDataService.update(editingItem.id, {
          label: data.label,
          isActive: data.isActive,
        });
        setItems((prev) => prev.map((i) => (i.id === editingItem.id ? res.data.data : i)));
        addToast({ type: 'success', title: 'Updated', message: 'Reference item updated.' });
      } else {
        const cat = toSnakeCase(data.categoryName);
        const val = toSnakeCase(data.label);
        const res = await referenceDataService.create({
          category: cat,
          value: val,
          label: data.label,
          sortOrder: 0,
          isActive: data.isActive,
          isSystem: false,
        });
        setItems((prev) => [...prev, res.data.data]);
        addToast({ type: 'success', title: 'Created', message: 'Reference item created.' });
      }
      closeDialog();
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (item: ReferenceItem) => {
    if (togglingIds.has(item.id)) return;
    setTogglingIds((prev) => new Set(prev).add(item.id));
    const next = !item.isActive;
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, isActive: next } : i)));
    try {
      await referenceDataService.update(item.id, { isActive: next });
    } catch (err) {
      setItems((prev) => prev.map((i) => (i.id === item.id ? item : i)));
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setTogglingIds((prev) => {
        const s = new Set(prev);
        s.delete(item.id);
        return s;
      });
    }
  };

  const handleDelete = async (item: ReferenceItem) => {
    if (!confirm(`Delete "${item.label}"? This cannot be undone.`)) return;
    setDeletingId(item.id);
    try {
      await referenceDataService.archive(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      addToast({ type: 'success', title: 'Deleted', message: `"${item.label}" has been deleted.` });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        addToast({
          type: 'error',
          title: 'In Use',
          message: 'This item is currently in use and cannot be deleted. Deactivate it instead.',
        });
      } else {
        addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
      }
    } finally {
      setDeletingId(null);
    }
  };

  const canReorder = !!selectedCategory && !searchTerm;

  const handleReorder = async (absIdx: number, direction: 'up' | 'down') => {
    if (!canReorder) return;
    const swapIdx = direction === 'up' ? absIdx - 1 : absIdx + 1;
    if (swapIdx < 0 || swapIdx >= filteredItems.length) return;
    const normalised = filteredItems.map((item, i) => ({ id: item.id, sortOrder: i }));
    const tmp = normalised[absIdx]!.sortOrder;
    normalised[absIdx]!.sortOrder = normalised[swapIdx]!.sortOrder;
    normalised[swapIdx]!.sortOrder = tmp;
    const snapshot = filteredItems.map((i) => ({ id: i.id, sortOrder: i.sortOrder }));
    const lookup = new Map(normalised.map((n) => [n.id, n.sortOrder]));
    setItems((prev) =>
      prev.map((i) => (lookup.has(i.id) ? { ...i, sortOrder: lookup.get(i.id)! } : i)),
    );
    setIsReordering(true);
    try {
      await referenceDataService.reorder(normalised);
    } catch (err) {
      const rollback = new Map(snapshot.map((s) => [s.id, s.sortOrder]));
      setItems((prev) =>
        prev.map((i) => (rollback.has(i.id) ? { ...i, sortOrder: rollback.get(i.id)! } : i)),
      );
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsReordering(false);
    }
  };

  const filteredItems = useMemo(
    () =>
      items
        .filter((item) => {
          const matchesCategory = !selectedCategory || item.category === selectedCategory;
          const query = searchTerm.toLowerCase();
          const matchesSearch =
            !query ||
            item.category.toLowerCase().includes(query) ||
            item.value.toLowerCase().includes(query) ||
            item.label.toLowerCase().includes(query);
          return matchesCategory && matchesSearch;
        })
        .sort((a, b) => {
          const catCmp = a.category.localeCompare(b.category);
          if (catCmp !== 0) return catCmp;
          const orderCmp = a.sortOrder - b.sortOrder;
          if (orderCmp !== 0) return orderCmp;
          return a.label.localeCompare(b.label);
        }),
    [items, selectedCategory, searchTerm],
  );

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedItems = filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const rangeStart = filteredItems.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredItems.length);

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
        <p className="mb-4 text-auburn">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reference Data"
        description="Manage lookup tables used in dropdowns across the platform"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Reference Data' },
        ]}
        actions={canCreate && <Button onClick={() => openDialog(null)}>+ Add Item</Button>}
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="w-full sm:max-w-xs">
          <Input
            placeholder="Search by category or label..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-full sm:max-w-xs">
          <NativeSelectField
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {dynamicCategories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </NativeSelectField>
        </div>
        {canReorder && (
          <p className="flex items-center text-xs text-secondary-500 sm:ml-2">
            ↕ Drag order with arrows
          </p>
        )}
      </div>

      {/* Table */}
      <Card className="border-2 border-secondary-100 bg-ivory">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-secondary-100 bg-secondary-50">
                  {canReorder && (
                    <th className="w-16 px-4 py-3 text-left font-medium text-secondary-700">
                      Order
                    </th>
                  )}
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Name</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Category</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Active</th>
                  <th className="px-4 py-3 text-right font-medium text-secondary-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.length === 0 ? (
                  <tr>
                    <td
                      colSpan={canReorder ? 5 : 4}
                      className="px-4 py-8 text-center text-secondary-500"
                    >
                      No reference items found.
                    </td>
                  </tr>
                ) : (
                  pagedItems.map((item, pageIdx) => {
                    const absIdx = (safePage - 1) * PAGE_SIZE + pageIdx;
                    const categoryVariant = (['info', 'warning', 'success', 'secondary'] as const)[
                      Math.max(
                        0,
                        dynamicCategories.findIndex((c) => c.value === item.category),
                      ) % 4
                    ];
                    return (
                      <tr
                        key={item.id}
                        className="border-b border-secondary-100 hover:bg-secondary-50"
                      >
                        {canReorder && (
                          <td className="px-4 py-3">
                            <div className="flex flex-col gap-0.5">
                              <button
                                type="button"
                                disabled={absIdx === 0 || isReordering}
                                onClick={() => void handleReorder(absIdx, 'up')}
                                className="flex h-5 w-5 items-center justify-center rounded text-secondary-400 transition-colors hover:bg-secondary-100 hover:text-secondary-700 disabled:opacity-30"
                                aria-label="Move up"
                              >
                                ▲
                              </button>
                              <button
                                type="button"
                                disabled={absIdx === filteredItems.length - 1 || isReordering}
                                onClick={() => void handleReorder(absIdx, 'down')}
                                className="flex h-5 w-5 items-center justify-center rounded text-secondary-400 transition-colors hover:bg-secondary-100 hover:text-secondary-700 disabled:opacity-30"
                                aria-label="Move down"
                              >
                                ▼
                              </button>
                            </div>
                          </td>
                        )}
                        <td className="px-4 py-3 font-medium text-secondary-900">{item.label}</td>
                        <td className="px-4 py-3">
                          <Badge variant={categoryVariant}>
                            {formatCategoryLabel(item.category)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Checkbox
                            variant="success"
                            size="sm"
                            checked={item.isActive}
                            disabled={togglingIds.has(item.id)}
                            onCheckedChange={() => void handleToggleActive(item)}
                            aria-label={item.isActive ? 'Active' : 'Inactive'}
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {canUpdate && (
                              <Button variant="outline" size="sm" onClick={() => openDialog(item)}>
                                Edit
                              </Button>
                            )}
                            {canDelete && !item.isSystem && (
                              <Button
                                variant="danger"
                                size="sm"
                                isLoading={deletingId === item.id}
                                onClick={() => void handleDelete(item)}
                              >
                                Delete
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {filteredItems.length > PAGE_SIZE && (
            <div className="flex items-center justify-between border-t border-secondary-100 px-4 py-3">
              <p className="text-sm text-secondary-500">
                Showing {rangeStart}–{rangeEnd} of {filteredItems.length} items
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

      {/* ── Add / Edit Dialog ── */}
      <Dialog
        open={showDialog}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
      >
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Reference Item' : 'Add Reference Item'}</DialogTitle>
          </DialogHeader>

          <form
            ref={dialogFormRef}
            noValidate
            onSubmit={handleSubmit(onSubmit, onDialogValidationError)}
            className="space-y-5"
          >
            {/* Category */}
            {editingItem ? (
              <div className="space-y-1">
                <p className="text-sm font-medium text-secondary-700">Category</p>
                <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50 px-3 py-2.5">
                  <span className="text-sm text-secondary-800">
                    {formatCategoryLabel(editingItem.category)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <Input
                  label="Category"
                  required
                  maxLength={100}
                  placeholder="e.g. Service Type, Risk Level"
                  {...register('categoryName')}
                  list="category-datalist"
                  error={formErrors.categoryName?.message}
                  hint={derivedCategory ? `→ stored as: ${derivedCategory}` : undefined}
                />
                <datalist id="category-datalist">
                  {dynamicCategories.map((c) => (
                    <option key={c.value} value={c.label} />
                  ))}
                </datalist>
              </div>
            )}

            {/* Name */}
            <Input
              label="Name"
              required
              maxLength={255}
              placeholder="e.g. Individual Counseling"
              {...register('label')}
              error={formErrors.label?.message}
              hint={!editingItem && derivedValue ? `→ stored as: ${derivedValue}` : undefined}
            />

            {/* Active */}
            <Checkbox
              label="Active"
              checked={watchedIsActive}
              onCheckedChange={(checked) => setValue('isActive', checked === true)}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting} loadingText="Saving...">
                {editingItem ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
