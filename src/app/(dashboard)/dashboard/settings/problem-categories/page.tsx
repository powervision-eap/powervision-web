'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Badge,
  PageHeader,
  Input,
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    try {
      const categorySetId = (formData.get('categorySetId') as string) || undefined;
      const typeValue = (formData.get('type') as string) || undefined;
      const data: Partial<ProblemCategory> = {
        name: formData.get('name') as string,
        code: formData.get('code') as string,
        description: (formData.get('description') as string) || undefined,
        categorySetId: categorySetId ?? null,
        type: typeValue ?? null,
        sequence: parseInt(formData.get('sequence') as string, 10) || 0,
        isActive: formData.get('isActive') === 'on',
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
      setShowAddDialog(false);
      setEditingCategory(null);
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
        actions={
          <Button
            onClick={() => {
              setEditingCategory(null);
              setShowAddDialog(true);
            }}
          >
            + Add Category
          </Button>
        }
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
          <select
            value={filterCategorySet}
            onChange={(e) => setFilterCategorySet(e.target.value)}
            className="rounded-xl border-2 border-secondary-200 bg-ivory px-3 py-2 text-sm text-ranger"
          >
            <option value="">All Category Sets</option>
            {categorySets.map((cs) => (
              <option key={cs.id} value={cs.id}>
                {cs.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <Card className="border-2 border-secondary-100 bg-ivory">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-secondary-100 bg-secondary-50">
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Code</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Name</th>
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
                    <td colSpan={7} className="px-4 py-8 text-center text-secondary-500">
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
                          onClick={() => {
                            setEditingCategory(cat);
                            setShowAddDialog(true);
                          }}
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
      {showAddDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-lg border-2 border-secondary-200 bg-ivory">
            <CardHeader>
              <CardTitle>
                {editingCategory ? 'Edit Problem Category' : 'Add Problem Category'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-900">
                    Name *
                  </label>
                  <Input
                    name="name"
                    defaultValue={editingCategory?.name}
                    required
                    maxLength={100}
                    className="rounded-xl border-2 border-secondary-200"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-900">
                    Code *
                  </label>
                  <Input
                    name="code"
                    defaultValue={editingCategory?.code}
                    required
                    maxLength={20}
                    readOnly={!!editingCategory}
                    className="rounded-xl border-2 border-secondary-200"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-900">Type</label>
                  <select
                    name="type"
                    defaultValue={editingCategory?.type ?? ''}
                    className="w-full rounded-xl border-2 border-secondary-200 bg-ivory px-3 py-2 text-sm text-ranger"
                  >
                    <option value="">Select type...</option>
                    <option value="personal">Personal</option>
                    <option value="work">Work</option>
                    <option value="family">Family</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-900">
                    Category Set
                  </label>
                  <select
                    name="categorySetId"
                    defaultValue={editingCategory?.categorySetId ?? ''}
                    className="w-full rounded-xl border-2 border-secondary-200 bg-ivory px-3 py-2 text-sm text-ranger"
                  >
                    <option value="">None</option>
                    {categorySets.map((cs) => (
                      <option key={cs.id} value={cs.id}>
                        {cs.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-900">
                    Description
                  </label>
                  <textarea
                    name="description"
                    defaultValue={editingCategory?.description ?? ''}
                    maxLength={500}
                    rows={3}
                    className="w-full rounded-xl border-2 border-secondary-200 bg-ivory px-3 py-2 text-sm text-ranger"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-900">
                    Sequence
                  </label>
                  <Input
                    name="sequence"
                    type="number"
                    min={0}
                    defaultValue={editingCategory?.sequence ?? 0}
                    className="rounded-xl border-2 border-secondary-200"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="isActive"
                    id="isActive"
                    defaultChecked={editingCategory ? editingCategory.isActive : true}
                    className="rounded-lg"
                  />
                  <label htmlFor="isActive" className="text-sm text-secondary-900">
                    Active
                  </label>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowAddDialog(false);
                      setEditingCategory(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : editingCategory ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
