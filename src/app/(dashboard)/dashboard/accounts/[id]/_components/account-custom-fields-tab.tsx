'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components/ui';
import { referenceDataService } from '@/lib/services';
import type { ReferenceItem } from '@/lib/services/reference-data';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

interface CategoryConfig {
  key: string;
  label: string;
  valueLabel: string;
  placeholder: string;
}

const EMPLOYEE_CATEGORIES: CategoryConfig[] = [
  {
    key: 'employee_department',
    label: 'Departments',
    valueLabel: 'Department',
    placeholder: 'e.g., Engineering, Human Resources',
  },
  {
    key: 'employee_division',
    label: 'Divisions',
    valueLabel: 'Division',
    placeholder: 'e.g., Operations, Technology',
  },
  {
    key: 'employee_work_location',
    label: 'Work Locations',
    valueLabel: 'Work Location',
    placeholder: 'e.g., Head Office, Remote, Makati',
  },
  {
    key: 'employee_business_unit',
    label: 'Business Units',
    valueLabel: 'Business Unit',
    placeholder: 'e.g., Retail Banking, Corporate',
  },
  {
    key: 'employee_entity',
    label: 'Entities',
    valueLabel: 'Entity',
    placeholder: 'e.g., HQ, Subsidiary, Branch',
  },
];

interface AddFormState {
  label: string;
  value: string;
}

interface EditState {
  itemId: string;
  label: string;
}

interface AccountCustomFieldsTabProps {
  accountId: string;
}

export function AccountCustomFieldsTab({ accountId }: AccountCustomFieldsTabProps) {
  const { addToast } = useToast();
  const [itemsByCategory, setItemsByCategory] = useState<Record<string, ReferenceItem[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [addForms, setAddForms] = useState<Record<string, AddFormState>>({});
  const [editState, setEditState] = useState<EditState | null>(null);
  const [savingCategory, setSavingCategory] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchCategoryItems = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const results = await Promise.all(
        EMPLOYEE_CATEGORIES.map((cat) =>
          referenceDataService.getByCategory(cat.key, accountId).then((res) => ({
            key: cat.key,
            // Show only account-scoped items in the management UI (filter out global ones)
            items: res.data.data.filter((item) => item.accountId === accountId),
          })),
        ),
      );
      const map: Record<string, ReferenceItem[]> = {};
      for (const { key, items } of results) {
        map[key] = items;
      }
      setItemsByCategory(map);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    void fetchCategoryItems();
  }, [fetchCategoryItems]);

  const handleAdd = async (categoryKey: string, overrideValue?: string) => {
    const form = addForms[categoryKey];
    const effectiveValue = overrideValue ?? form?.value ?? '';
    if (!form?.label.trim() || !effectiveValue.trim()) return;

    setSavingCategory(categoryKey);
    try {
      await referenceDataService.create({
        category: categoryKey,
        value: effectiveValue.trim().toLowerCase().replace(/\s+/g, '_'),
        label: form.label.trim(),
        accountId,
        isActive: true,
      });
      addToast({ type: 'success', title: 'Item added', message: `"${form.label.trim()}" added.` });
      setAddForms((prev) => ({ ...prev, [categoryKey]: { label: '', value: '' } }));
      await fetchCategoryItems();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to add item', message: getErrorMessage(err) });
    } finally {
      setSavingCategory(null);
    }
  };

  const handleEditSave = async () => {
    if (!editState) return;
    setSavingCategory(editState.itemId);
    try {
      await referenceDataService.update(editState.itemId, { label: editState.label.trim() });
      addToast({ type: 'success', title: 'Item updated', message: 'Label saved.' });
      setEditState(null);
      await fetchCategoryItems();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to update item', message: getErrorMessage(err) });
    } finally {
      setSavingCategory(null);
    }
  };

  const handleDelete = async (itemId: string, label: string) => {
    if (!confirm(`Remove "${label}"? This cannot be undone.`)) return;
    setDeletingId(itemId);
    try {
      await referenceDataService.archive(itemId);
      addToast({ type: 'success', title: 'Item removed', message: `"${label}" has been removed.` });
      await fetchCategoryItems();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to remove item', message: getErrorMessage(err) });
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-40 animate-pulse rounded-2xl bg-secondary-100" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-6 text-center">
        <p className="text-danger-600">{error}</p>
        <Button variant="outline" className="mt-4" onClick={() => void fetchCategoryItems()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-secondary-500">
        Manage custom dropdown values for employee fields in this account. These values appear in
        the Department, Division, Work Location, Business Unit, and Entity selectors when adding or
        editing employees.
      </p>

      {EMPLOYEE_CATEGORIES.map((cat) => {
        const items = itemsByCategory[cat.key] ?? [];
        const form = addForms[cat.key] ?? { label: '', value: '' };
        const isSavingThis = savingCategory === cat.key;

        return (
          <Card key={cat.key}>
            <CardHeader>
              <CardTitle className="text-base">{cat.label}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Existing items */}
              {items.length === 0 ? (
                <p className="text-sm text-secondary-400">
                  No custom {cat.label.toLowerCase()} defined. Add one below.
                </p>
              ) : (
                <div className="divide-y divide-secondary-100 rounded-xl border-2 border-secondary-100">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 px-4 py-3"
                    >
                      {editState?.itemId === item.id ? (
                        <Input
                          value={editState.label}
                          onChange={(e) => setEditState({ itemId: item.id, label: e.target.value })}
                          className="flex-1"
                          autoFocus
                        />
                      ) : (
                        <div className="flex-1">
                          <p className="text-sm font-medium text-secondary-900">{item.label}</p>
                          <p className="text-xs text-secondary-400">Value: {item.value}</p>
                        </div>
                      )}
                      <div className="flex shrink-0 gap-2">
                        {editState?.itemId === item.id ? (
                          <>
                            <Button
                              size="sm"
                              variant="primary"
                              isLoading={savingCategory === item.id}
                              loadingText="Saving..."
                              onClick={() => void handleEditSave()}
                            >
                              Save
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => setEditState(null)}>
                              Cancel
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditState({ itemId: item.id, label: item.label })}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              isLoading={deletingId === item.id}
                              loadingText="..."
                              onClick={() => void handleDelete(item.id, item.label)}
                            >
                              Remove
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add new item form */}
              <div className="rounded-xl border-2 border-dashed border-secondary-200 p-4">
                <p className="mb-3 text-sm font-medium text-secondary-700">Add {cat.valueLabel}</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="Display Label"
                    placeholder={cat.placeholder}
                    value={form.label}
                    onChange={(e) =>
                      setAddForms((prev) => ({
                        ...prev,
                        [cat.key]: { ...form, label: e.target.value },
                      }))
                    }
                  />
                  <Input
                    label="Value Key"
                    placeholder="e.g., engineering (auto-generated)"
                    value={form.value}
                    hint="Auto-generated from label if left blank"
                    onChange={(e) =>
                      setAddForms((prev) => ({
                        ...prev,
                        [cat.key]: { ...form, value: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="mt-3 flex justify-end">
                  <Button
                    size="sm"
                    variant="primary"
                    isLoading={isSavingThis}
                    loadingText="Adding..."
                    disabled={!form.label.trim()}
                    onClick={() => {
                      // Auto-generate value from label if not provided; pass directly to
                      // handleAdd to avoid stale-closure on pre-setState addForms
                      const autoValue =
                        form.value.trim() ||
                        form.label
                          .trim()
                          .toLowerCase()
                          .replace(/\s+/g, '_')
                          .replace(/[^\w_]/g, '');
                      void handleAdd(cat.key, autoValue);
                    }}
                  >
                    Add {cat.valueLabel}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
