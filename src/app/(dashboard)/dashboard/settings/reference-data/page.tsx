'use client';

import { useState, useEffect } from 'react';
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

const PAGE_SIZE = 20;

/** Convert snake_case category key → Title Case for display */
function formatCategoryLabel(category: string): string {
  return category
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/** Convert any human-readable string → snake_case machine key */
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

  const [items, setItems] = useState<ReferenceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<ReferenceItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // ── Form state ─────────────────────────────────────────────────────────
  const [formCategoryName, setFormCategoryName] = useState('');
  const [formLabel, setFormLabel] = useState('');
  const [formIsActive, setFormIsActive] = useState(true);

  const derivedCategory = toSnakeCase(formCategoryName);
  const derivedValue = toSnakeCase(formLabel);

  // Derived category list from loaded items
  const dynamicCategories = [...new Set(items.map((i) => i.category))]
    .sort()
    .map((cat) => ({ value: cat, label: formatCategoryLabel(cat) }));

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  // ── Fetch ──────────────────────────────────────────────────────────────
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

  // ── Dialog helpers ─────────────────────────────────────────────────────
  const openDialog = (item: ReferenceItem | null) => {
    setEditingItem(item);
    setFormCategoryName(item ? formatCategoryLabel(item.category) : '');
    setFormLabel(item?.label ?? '');
    setFormIsActive(item ? item.isActive : true);
    setShowDialog(true);
  };

  const closeDialog = () => {
    setShowDialog(false);
    setEditingItem(null);
  };

  // ── Submit ─────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingItem) {
        const res = await referenceDataService.update(editingItem.id, {
          label: formLabel,
          isActive: formIsActive,
        });
        setItems((prev) => prev.map((i) => (i.id === editingItem.id ? res.data.data : i)));
        addToast({ type: 'success', title: 'Updated', message: 'Reference item updated.' });
      } else {
        const res = await referenceDataService.create({
          category: derivedCategory,
          value: derivedValue,
          label: formLabel,
          sortOrder: 0,
          isActive: formIsActive,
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

  // ── Toggle active inline ───────────────────────────────────────────────
  const handleToggleActive = async (item: ReferenceItem) => {
    const next = !item.isActive;
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, isActive: next } : i)));
    try {
      await referenceDataService.update(item.id, { isActive: next });
    } catch (err) {
      setItems((prev) => prev.map((i) => (i.id === item.id ? item : i)));
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    }
  };

  // ── Duplicate validation ───────────────────────────────────────────────
  const candidateCategory = editingItem ? editingItem.category : derivedCategory;
  const isDuplicateLabel =
    formLabel.trim().length > 0 &&
    items.some(
      (item) =>
        item.category === candidateCategory &&
        item.label.trim().toLowerCase() === formLabel.trim().toLowerCase() &&
        item.id !== editingItem?.id,
    );

  const isDuplicateCategory =
    !editingItem &&
    formCategoryName.trim().length > 0 &&
    derivedCategory.length > 0 &&
    !items.some((item) => item.category === derivedCategory) &&
    items.some(
      (item) =>
        formatCategoryLabel(item.category).toLowerCase() === formCategoryName.trim().toLowerCase(),
    );

  const isFormValid =
    formLabel.trim().length > 0 &&
    (!!editingItem || formCategoryName.trim().length > 0) &&
    !isDuplicateLabel &&
    !isDuplicateCategory;

  // ── Filter + sort + paginate ───────────────────────────────────────────
  const filteredItems = items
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
      return a.label.localeCompare(b.label);
    });

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedItems = filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const rangeStart = filteredItems.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredItems.length);

  // ── Loading / error states ─────────────────────────────────────────────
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

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reference Data"
        description="Manage lookup tables used in dropdowns across the platform"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Reference Data' },
        ]}
        actions={<Button onClick={() => openDialog(null)}>+ Add Item</Button>}
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="w-full sm:max-w-xs">
          <Input
            placeholder="Search by category or label..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="rounded-xl border-2 border-secondary-200"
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
      </div>

      {/* Table */}
      <Card className="border-2 border-secondary-100 bg-white">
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
                {pagedItems.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-secondary-500">
                      No reference items found.
                    </td>
                  </tr>
                ) : (
                  pagedItems.map((item) => {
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
                            onCheckedChange={() => void handleToggleActive(item)}
                            aria-label={item.isActive ? 'Active' : 'Inactive'}
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="outline" size="sm" onClick={() => openDialog(item)}>
                            Edit
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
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

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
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
                  value={formCategoryName}
                  onChange={(e) => setFormCategoryName(e.target.value)}
                  list="category-datalist"
                  error={
                    isDuplicateCategory ? 'A category with this name already exists.' : undefined
                  }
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
              value={formLabel}
              onChange={(e) => setFormLabel(e.target.value)}
              error={
                isDuplicateLabel
                  ? 'A name with this value already exists in this category.'
                  : undefined
              }
            />

            {/* Active */}
            <Checkbox
              label="Active"
              checked={formIsActive}
              onCheckedChange={(checked) => setFormIsActive(checked === true)}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={!isFormValid || isSubmitting}>
                {isSubmitting ? 'Saving…' : editingItem ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
