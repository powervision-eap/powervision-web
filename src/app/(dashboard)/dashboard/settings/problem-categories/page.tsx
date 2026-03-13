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
} from '@/components/ui';
import {
  problemCategoriesService,
  ProblemCategory,
  categorySetsService,
  CategorySet,
} from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

const TYPE_BADGE_VARIANT: Record<string, 'info' | 'success' | 'warning' | 'secondary'> = {
  personal: 'info',
  work: 'success',
  family: 'warning',
};

export default function ProblemCategoriesPage() {
  const { addToast } = useToast();
  const [categories, setCategories] = useState<ProblemCategory[]>([]);
  const [categorySets, setCategorySets] = useState<CategorySet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProblemCategory | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategorySet, setFilterCategorySet] = useState('');

  // Controlled form state for dialog
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formType, setFormType] = useState('');
  const [formCategorySetId, setFormCategorySetId] = useState('');
  const [formParentCategoryId, setFormParentCategoryId] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formSequence, setFormSequence] = useState(0);
  const [formIsActive, setFormIsActive] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        const [catRes, setRes] = await Promise.all([
          problemCategoriesService.list({ page: 1, limit: 100 }),
          categorySetsService.list({ page: 1, limit: 100 }),
        ]);
        if (!cancelled) {
          setCategories(catRes.data.data);
          setCategorySets(setRes.data.data);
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

  const openDialog = (cat: ProblemCategory | null) => {
    setEditingCategory(cat);
    setFormName(cat?.name ?? '');
    setFormCode(cat?.code ?? '');
    setFormType(cat?.type ?? '');
    setFormCategorySetId(cat?.categorySetId ?? '');
    setFormParentCategoryId(cat?.parentCategoryId ?? '');
    setFormDescription(cat?.description ?? '');
    setFormSequence(cat?.sequence ?? 0);
    setFormIsActive(cat ? cat.isActive : true);
    setShowAddDialog(true);
  };

  const closeDialog = () => {
    setShowAddDialog(false);
    setEditingCategory(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const data: Partial<ProblemCategory> = {
        name: formName,
        code: formCode,
        description: formDescription || undefined,
        categorySetId: formCategorySetId || null,
        parentCategoryId: formParentCategoryId || null,
        type: formType || null,
        sequence: formSequence,
        isActive: formIsActive,
      };

      if (editingCategory) {
        const res = await problemCategoriesService.update(editingCategory.id, data);
        setCategories((prev) => prev.map((c) => (c.id === editingCategory.id ? res.data.data : c)));
        addToast({ type: 'success', title: 'Updated', message: 'Problem category updated.' });
      } else {
        const res = await problemCategoriesService.create(data);
        setCategories((prev) => [...prev, res.data.data]);
        addToast({ type: 'success', title: 'Created', message: 'Problem category created.' });
      }
      closeDialog();
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleArchive = async (id: string) => {
    if (!confirm('Archive this problem category?')) return;
    try {
      await problemCategoriesService.archive(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      addToast({ type: 'success', title: 'Archived', message: 'Problem category archived.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    }
  };

  const filteredCategories = categories.filter((c) => {
    const matchesSearch =
      c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategorySet = filterCategorySet ? c.categorySetId === filterCategorySet : true;
    return matchesSearch && matchesCategorySet;
  });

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
        title="Problem Categories"
        description="Manage problem category codes used in case management"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Problem Categories' },
        ]}
        actions={<Button onClick={() => openDialog(null)}>+ Add Category</Button>}
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="max-w-sm flex-1">
          <Input
            placeholder="Search by code or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="rounded-xl border-2 border-secondary-200"
          />
        </div>
        <div>
          <NativeSelectField
            value={filterCategorySet}
            onChange={(e) => setFilterCategorySet(e.target.value)}
          >
            <option value="">All Category Sets</option>
            {categorySets.map((cs) => (
              <option key={cs.id} value={cs.id}>
                {cs.name}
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
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Code</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Name</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Parent</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Type</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">
                    Category Set
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Seq</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Status</th>
                  <th className="px-4 py-3 text-right font-medium text-secondary-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-secondary-500">
                      No problem categories found.
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((cat) => (
                    <tr
                      key={cat.id}
                      className="border-b border-secondary-100 hover:bg-secondary-50"
                    >
                      <td className="px-4 py-3 font-mono font-medium text-primary-600">
                        {cat.code}
                      </td>
                      <td className="px-4 py-3 text-ranger">{cat.name}</td>
                      <td className="px-4 py-3 text-secondary-600">
                        {cat.parentCategoryId ? (
                          <span className="text-sm">
                            {categories.find((c) => c.id === cat.parentCategoryId)?.name ?? (
                              <span className="font-mono text-xs text-secondary-400">
                                {cat.parentCategoryId.slice(0, 8)}…
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-secondary-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {cat.type ? (
                          <Badge variant={TYPE_BADGE_VARIANT[cat.type] ?? 'secondary'}>
                            {cat.type.charAt(0).toUpperCase() + cat.type.slice(1)}
                          </Badge>
                        ) : (
                          <span className="text-secondary-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-secondary-600">
                        {cat.categorySet?.name ?? <span className="text-secondary-400">—</span>}
                      </td>
                      <td className="px-4 py-3 text-secondary-600">{cat.sequence}</td>
                      <td className="px-4 py-3">
                        <Badge variant={cat.isActive ? 'success' : 'secondary'}>
                          {cat.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="mr-2"
                          onClick={() => openDialog(cat)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => void handleArchive(cat.id)}
                        >
                          Archive
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog
        open={showAddDialog}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
      >
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? 'Edit Problem Category' : 'Add Problem Category'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <Input
              label="Name"
              required
              maxLength={100}
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
            />
            <Input
              label="Code"
              required
              maxLength={20}
              readOnly={!!editingCategory}
              value={formCode}
              onChange={(e) => setFormCode(e.target.value)}
            />
            <NativeSelectField
              label="Type"
              value={formType}
              onChange={(e) => setFormType(e.target.value)}
            >
              <option value="">Select type...</option>
              <option value="personal">Personal</option>
              <option value="work">Work</option>
              <option value="family">Family</option>
            </NativeSelectField>
            <NativeSelectField
              label="Category Set"
              value={formCategorySetId}
              onChange={(e) => setFormCategorySetId(e.target.value)}
            >
              <option value="">None</option>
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
              {categories
                .filter((c) => !editingCategory || c.id !== editingCategory.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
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
            <Input
              label="Sequence"
              type="number"
              min={0}
              value={formSequence}
              onChange={(e) => setFormSequence(parseInt(e.target.value, 10) || 0)}
            />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formIsActive}
                onChange={(e) => setFormIsActive(e.target.checked)}
                className="rounded-lg"
              />
              <label htmlFor="isActive" className="text-sm text-secondary-900">
                Active
              </label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : editingCategory ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
