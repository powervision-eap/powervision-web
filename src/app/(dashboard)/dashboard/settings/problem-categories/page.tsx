'use client';

import { useState, useEffect, useMemo, Fragment } from 'react';
import {
  Card,
  CardContent,
  Button,
  PageHeader,
  Input,
  Textarea,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Checkbox,
} from '@/components/ui';
import { problemCategoriesService, ProblemCategory } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

/** Auto-generate a stable code slug from a human name */
function generateCode(name: string): string {
  return name
    .toUpperCase()
    .trim()
    .replace(/[^A-Z0-9\s]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 20);
}

export default function ProblemCategoriesPage() {
  const { addToast } = useToast();
  const [categories, setCategories] = useState<ProblemCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProblemCategory | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formParentCategoryId, setFormParentCategoryId] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formIsActive, setFormIsActive] = useState(true);
  const [formIssueLevel, setFormIssueLevel] = useState<'main' | 'sub'>('main');

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        const res = await problemCategoriesService.list({ page: 1, limit: 200 });
        if (!cancelled) setCategories(res.data.data);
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

  // ─── Derived data ────────────────────────────────────────────────────────────

  const { mainRows, subMap } = useMemo(() => {
    const term = searchTerm.toLowerCase();

    const matches = (c: ProblemCategory) =>
      !term || c.code.toLowerCase().includes(term) || c.name.toLowerCase().includes(term);

    const allMains = categories.filter((c) => !c.parentCategoryId);
    const knownMainIds = new Set(allMains.map((m) => m.id));

    const subsByParent = new Map<string, ProblemCategory[]>();
    for (const c of categories) {
      if (!c.parentCategoryId || !knownMainIds.has(c.parentCategoryId)) continue;
      const arr = subsByParent.get(c.parentCategoryId) ?? [];
      arr.push(c);
      subsByParent.set(c.parentCategoryId, arr);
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
  }, [categories, searchTerm]);

  const mainIssuesForDropdown = useMemo(
    () =>
      categories.filter((c) => !c.parentCategoryId && c.isActive && c.id !== editingCategory?.id),
    [categories, editingCategory],
  );

  const isDuplicateName =
    formName.trim().length > 0 &&
    categories.some(
      (c) =>
        c.name.trim().toLowerCase() === formName.trim().toLowerCase() &&
        c.id !== editingCategory?.id,
    );

  const isFormValid =
    formName.trim().length > 0 &&
    formCode.trim().length > 0 &&
    (formIssueLevel === 'main' || formParentCategoryId.length > 0) &&
    !isDuplicateName;

  // ─── Dialog helpers ───────────────────────────────────────────────────────────

  const openDialog = (
    cat: ProblemCategory | null,
    mode?: 'main' | 'sub',
    preselectedParent?: string,
  ) => {
    setEditingCategory(cat);
    setFormIssueLevel(cat ? (cat.parentCategoryId ? 'sub' : 'main') : (mode ?? 'main'));
    setFormName(cat?.name ?? '');
    setFormCode(cat?.code ?? '');
    setFormParentCategoryId(cat?.parentCategoryId ?? preselectedParent ?? '');
    setFormDescription(cat?.description ?? '');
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
        description: formDescription || null,
        parentCategoryId: formIssueLevel === 'sub' ? formParentCategoryId || null : null,
        isActive: formIsActive,
      };
      if (editingCategory) {
        const res = await problemCategoriesService.update(editingCategory.id, data);
        setCategories((prev) => prev.map((c) => (c.id === editingCategory.id ? res.data.data : c)));
        addToast({ type: 'success', title: 'Updated', message: 'Presenting issue updated.' });
      } else {
        const res = await problemCategoriesService.create(data);
        setCategories((prev) => [...prev, res.data.data]);
        addToast({ type: 'success', title: 'Created', message: 'Presenting issue created.' });
      }
      closeDialog();
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (cat: ProblemCategory) => {
    try {
      const res = await problemCategoriesService.update(cat.id, { isActive: !cat.isActive });
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? res.data.data : c)));
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    }
  };

  // ─── Loading / Error states ───────────────────────────────────────────────────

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

  // ─── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      <PageHeader
        title="Presenting Problems"
        description="Manage presenting issues and sub-issues for EAP case intake"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Presenting Problems' },
        ]}
        actions={<Button onClick={() => openDialog(null, 'main')}>+ Add Issue</Button>}
      />

      {/* Search */}
      <div className="max-w-sm">
        <Input
          placeholder="Search by code or name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="rounded-xl border-2 border-secondary-200"
        />
      </div>

      {/* Table */}
      <Card className="border-2 border-secondary-100 bg-white">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-secondary-100 bg-secondary-50">
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Name</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Active</th>
                  <th className="px-4 py-3 text-right font-medium text-secondary-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {mainRows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-secondary-500">
                      No presenting issues found.
                    </td>
                  </tr>
                ) : (
                  mainRows.map((main) => {
                    const subs = subMap.get(main.id) ?? [];
                    return (
                      <Fragment key={main.id}>
                        {/* Primary issue row */}
                        <tr className="border-b border-secondary-100 hover:bg-secondary-50">
                          <td className="px-4 py-3 font-medium text-secondary-900">{main.name}</td>
                          <td className="px-4 py-3">
                            <Checkbox
                              variant="success"
                              size="sm"
                              checked={main.isActive}
                              onCheckedChange={() => void handleToggleActive(main)}
                              aria-label={main.isActive ? 'Active' : 'Inactive'}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button variant="outline" size="sm" onClick={() => openDialog(main)}>
                              Edit
                            </Button>
                          </td>
                        </tr>

                        {/* Sub-issue rows */}
                        {subs.map((sub) => (
                          <tr
                            key={sub.id}
                            className="border-b border-secondary-100 hover:bg-secondary-50"
                          >
                            <td className="py-3 pl-10 pr-4">
                              <div className="flex items-center gap-2">
                                <div className="h-3 w-0.5 rounded-full bg-secondary-300" />
                                <span className="font-medium text-secondary-900">{sub.name}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <Checkbox
                                variant="success"
                                size="sm"
                                checked={sub.isActive}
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
                ? 'Edit Presenting Issue'
                : formIssueLevel === 'main'
                  ? 'Add Primary Issue'
                  : 'Add Sub-Issue'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {/* Level toggle — create only */}
            {!editingCategory && (
              <div className="flex gap-2">
                {(['main', 'sub'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => {
                      setFormIssueLevel(level);
                      if (level === 'main') setFormParentCategoryId('');
                    }}
                    className={`flex-1 rounded-xl border-2 px-4 py-2.5 text-sm font-medium transition-all ${
                      formIssueLevel === level
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-secondary-200 bg-white text-secondary-600 hover:bg-secondary-50'
                    }`}
                  >
                    {level === 'main' ? 'Primary Issue' : 'Sub-Issue'}
                  </button>
                ))}
              </div>
            )}

            <Input
              label="Name"
              required
              maxLength={100}
              value={formName}
              onChange={(e) => {
                setFormName(e.target.value);
                if (!editingCategory) setFormCode(generateCode(e.target.value));
              }}
              error={
                isDuplicateName ? 'A presenting issue with this name already exists.' : undefined
              }
            />
            <Input
              label="Code"
              required
              maxLength={20}
              value={formCode}
              readOnly={!!editingCategory}
              onChange={(e) => setFormCode(e.target.value.toUpperCase())}
            />

            {formIssueLevel === 'sub' && (
              <div className="w-full">
                <label className="mb-1.5 block text-sm font-medium text-secondary-900">
                  Parent Issue <span className="text-danger-500">*</span>
                </label>
                <select
                  required
                  value={formParentCategoryId}
                  onChange={(e) => setFormParentCategoryId(e.target.value)}
                  className="w-full rounded-xl border-2 border-secondary-200 bg-white px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/10"
                >
                  <option value="">Select a primary issue...</option>
                  {mainIssuesForDropdown.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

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
              <Button type="submit" disabled={!isFormValid || isSubmitting}>
                {isSubmitting ? 'Saving...' : editingCategory ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
