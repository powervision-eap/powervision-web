'use client';

import { useState, useEffect } from 'react';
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Checkbox,
} from '@/components/ui';
import { serviceCodesService, ServiceCode } from '@/lib/services';
import { referenceDataService, ReferenceItem } from '@/lib/services/reference-data';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';

const PAGE_SIZE = 20;

/** Auto-generate a stable code slug from a human name */
function generateCode(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 20);
}

export default function ServiceCodesPage() {
  const { addToast } = useToast();
  const { formRef: dialogFormRef, onValidationError: onDialogValidationError } =
    useFormValidation();
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);
  const [categories, setCategories] = useState<ReferenceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingCode, setEditingCode] = useState<ServiceCode | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());

  // Form state
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formBillable, setFormBillable] = useState(true);
  const [formIsActive, setFormIsActive] = useState(true);
  const [dialogSubmitted, setDialogSubmitted] = useState(false);

  const isDuplicateName =
    formName.trim().length > 0 &&
    serviceCodes.some(
      (sc) =>
        sc.name.trim().toLowerCase() === formName.trim().toLowerCase() && sc.id !== editingCode?.id,
    );

  const isFormValid = formName.trim().length > 0 && formCategory.length > 0 && !isDuplicateName;

  // Computed field errors — only shown after first dialog submit attempt
  const nameError =
    dialogSubmitted && !formName.trim()
      ? 'Name is required'
      : isDuplicateName
        ? 'A service type with this name already exists.'
        : undefined;
  const categoryError = dialogSubmitted && !formCategory ? 'Category is required' : undefined;

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  // ── Fetch ──────────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        const [codesRes, categoriesRes] = await Promise.all([
          serviceCodesService.list({ page: 1, limit: 500 }),
          referenceDataService.getByCategory('service_code_category'),
        ]);
        if (!cancelled) {
          setServiceCodes(codesRes.data.data);
          setCategories(categoriesRes.data.data);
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

  // ── Dialog helpers ─────────────────────────────────────────────────────
  const openDialog = (sc: ServiceCode | null) => {
    setEditingCode(sc);
    setFormCode(sc?.code ?? '');
    setFormName(sc?.name ?? '');
    setFormCategory(sc?.category ?? '');
    setFormDescription(sc?.description ?? '');
    setFormBillable(sc ? sc.isBillable : true);
    setFormIsActive(sc ? sc.isActive : true);
    setShowAddDialog(true);
  };

  const closeDialog = () => {
    setShowAddDialog(false);
    setEditingCode(null);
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
      const data = {
        code: formCode,
        name: formName,
        description: formDescription || undefined,
        category: formCategory,
        isBillable: formBillable,
        isActive: formIsActive,
      };

      if (editingCode) {
        const res = await serviceCodesService.update(editingCode.id, data);
        setServiceCodes((prev) =>
          prev.map((sc) => (sc.id === editingCode.id ? res.data.data : sc)),
        );
        addToast({ type: 'success', title: 'Updated', message: 'Service type updated.' });
      } else {
        const res = await serviceCodesService.create(data);
        setServiceCodes((prev) => [...prev, res.data.data]);
        addToast({ type: 'success', title: 'Created', message: 'Service type created.' });
      }
      closeDialog();
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Toggle active inline ───────────────────────────────────────────────
  const handleToggleActive = async (sc: ServiceCode) => {
    if (togglingIds.has(sc.id)) return;
    setTogglingIds((prev) => new Set(prev).add(sc.id));
    const next = !sc.isActive;
    setServiceCodes((prev) => prev.map((s) => (s.id === sc.id ? { ...s, isActive: next } : s)));
    try {
      await serviceCodesService.update(sc.id, { isActive: next });
    } catch (err) {
      setServiceCodes((prev) => prev.map((s) => (s.id === sc.id ? sc : s)));
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(sc.id);
        return next;
      });
    }
  };

  // ── Filter + paginate ──────────────────────────────────────────────────
  const filteredCodes = serviceCodes
    .filter((sc) => {
      const matchesCategory = !selectedCategory || sc.category === selectedCategory;
      const query = searchTerm.toLowerCase();
      const matchesSearch =
        !query ||
        sc.name.toLowerCase().includes(query) ||
        sc.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const totalPages = Math.max(1, Math.ceil(filteredCodes.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedCodes = filteredCodes.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const rangeStart = filteredCodes.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredCodes.length);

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
        title="Service Types"
        description="Manage EAP service types used in program scope"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Service Types' },
        ]}
        actions={<Button onClick={() => openDialog(null)}>+ Add Service Type</Button>}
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
        {categories.length > 0 && (
          <div className="w-full sm:max-w-xs">
            <NativeSelectField
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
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
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Billable</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Active</th>
                  <th className="px-4 py-3 text-right font-medium text-secondary-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedCodes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-secondary-500">
                      No service types found.
                    </td>
                  </tr>
                ) : (
                  pagedCodes.map((sc) => (
                    <tr key={sc.id} className="border-b border-secondary-100 hover:bg-secondary-50">
                      <td className="px-4 py-3 font-medium text-secondary-900">{sc.name}</td>
                      <td className="px-4 py-3">
                        {sc.category ? (
                          <Badge
                            variant={
                              (['info', 'warning', 'success', 'secondary'] as const)[
                                Math.max(
                                  0,
                                  categories.findIndex((c) => c.value === sc.category),
                                ) % 4
                              ]
                            }
                          >
                            {categories.find((c) => c.value === sc.category)?.label ?? sc.category}
                          </Badge>
                        ) : (
                          <span className="text-secondary-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={sc.isBillable ? 'success' : 'secondary'}>
                          {sc.isBillable ? 'Yes' : 'No'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Checkbox
                          variant="success"
                          size="sm"
                          checked={sc.isActive}
                          disabled={togglingIds.has(sc.id)}
                          onCheckedChange={() => void handleToggleActive(sc)}
                          aria-label={sc.isActive ? 'Active' : 'Inactive'}
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="outline" size="sm" onClick={() => openDialog(sc)}>
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredCodes.length > PAGE_SIZE && (
            <div className="flex items-center justify-between border-t border-secondary-100 px-4 py-3">
              <p className="text-sm text-secondary-500">
                Showing {rangeStart}–{rangeEnd} of {filteredCodes.length} items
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
            <DialogTitle>{editingCode ? 'Edit Service Type' : 'Add Service Type'}</DialogTitle>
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
                if (!editingCode) setFormCode(generateCode(e.target.value));
              }}
              error={nameError}
            />
            <NativeSelectField
              label="Category"
              required
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value)}
              error={categoryError}
            >
              <option value="">Select category...</option>
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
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
            <div className="flex items-center gap-4">
              <Checkbox
                label="Billable"
                checked={formBillable}
                onCheckedChange={(checked) => setFormBillable(checked === true)}
              />
              <Checkbox
                label="Active"
                checked={formIsActive}
                onCheckedChange={(checked) => setFormIsActive(checked === true)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting} loadingText="Saving...">
                {editingCode ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
