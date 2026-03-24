'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  NativeSelectField,
} from '@/components/ui';
import { referenceDataService, customFieldsService } from '@/lib/services';
import type { CustomFieldDefinition, FieldUsageCounts } from '@/lib/services/custom-fields';
import type { ReferenceItem } from '@/lib/services/reference-data';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────

interface EditFieldState {
  fieldId: string;
  label: string;
  isActive: boolean;
  fieldType: 'text' | 'select';
}

interface EditOptionState {
  itemId: string;
  label: string;
}

interface AccountCustomFieldsTabProps {
  accountId: string;
}

// ────────────────────────────────────────────────────────────
// Component
// ────────────────────────────────────────────────────────────

export function AccountCustomFieldsTab({ accountId }: AccountCustomFieldsTabProps) {
  const { addToast } = useToast();

  // Field definitions
  const [fields, setFields] = useState<CustomFieldDefinition[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Select options per field (keyed by field definition id)
  const [optionsByField, setOptionsByField] = useState<Record<string, ReferenceItem[]>>({});

  // Usage counts — drives Remove button visibility
  const [usage, setUsage] = useState<FieldUsageCounts>({ fields: {}, options: {} });

  // Add new field form
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<'text' | 'select'>('text');
  const [isAddingField, setIsAddingField] = useState(false);

  // Edit field state
  const [editField, setEditField] = useState<EditFieldState | null>(null);
  const [savingFieldId, setSavingFieldId] = useState<string | null>(null);
  const [deletingFieldId, setDeletingFieldId] = useState<string | null>(null);

  // Add option form (keyed by field id)
  const [addOptionLabel, setAddOptionLabel] = useState<Record<string, string>>({});
  const [addingOptionFieldId, setAddingOptionFieldId] = useState<string | null>(null);

  // Edit option state
  const [editOption, setEditOption] = useState<EditOptionState | null>(null);
  const [savingOptionId, setSavingOptionId] = useState<string | null>(null);
  const [deletingOptionId, setDeletingOptionId] = useState<string | null>(null);

  // ── Fetch field definitions ──
  const fetchFields = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [defsRes, usageRes] = await Promise.all([
        customFieldsService.getByAccount(accountId, 'employee', { includeInactive: true }),
        customFieldsService.getUsage(accountId),
      ]);
      setFields(defsRes.data);
      setUsage(usageRes.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [accountId]);

  // ── Fetch select options for all select-type fields ──
  const fetchOptions = useCallback(
    async (fieldDefs: CustomFieldDefinition[]) => {
      const selectFields = fieldDefs.filter((f) => f.fieldType === 'select');
      if (selectFields.length === 0) return;

      try {
        const results = await Promise.all(
          selectFields.map((f) =>
            referenceDataService
              .getByCategory(`employee_${f.fieldKey}`, accountId, undefined, {
                includeInactive: true,
              })
              .then((res) => ({
                fieldId: f.id,
                items: res.data.data.filter((item) => item.accountId === accountId),
              })),
          ),
        );
        const map: Record<string, ReferenceItem[]> = {};
        for (const { fieldId, items } of results) {
          map[fieldId] = items;
        }
        setOptionsByField(map);
      } catch {
        // Options fetch failure is non-fatal; fields still render
      }
    },
    [accountId],
  );

  useEffect(() => {
    void fetchFields();
  }, [fetchFields]);

  useEffect(() => {
    if (fields.length > 0) void fetchOptions(fields);
  }, [fields, fetchOptions]);

  // ── Field CRUD handlers ──

  const handleAddField = async () => {
    if (!newFieldLabel.trim()) return;
    setIsAddingField(true);
    try {
      await customFieldsService.create({
        accountId,
        label: newFieldLabel.trim(),
        fieldType: newFieldType,
        formTarget: 'employee',
      });
      addToast({
        type: 'success',
        title: 'Field added',
        message: `"${newFieldLabel.trim()}" added.`,
      });
      setNewFieldLabel('');
      setNewFieldType('text');
      await fetchFields();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to add field', message: getErrorMessage(err) });
    } finally {
      setIsAddingField(false);
    }
  };

  const handleSaveField = async () => {
    if (!editField) return;
    setSavingFieldId(editField.fieldId);
    try {
      await customFieldsService.update(editField.fieldId, {
        label: editField.label.trim(),
        isActive: editField.isActive,
        fieldType: editField.fieldType,
      });
      addToast({ type: 'success', title: 'Field updated', message: 'Changes saved.' });
      const savedFieldType = editField.fieldType;
      setEditField(null);
      await fetchFields().then(() => {
        // If type changed to select, re-fetch options for the updated fields
        if (savedFieldType === 'select') {
          void customFieldsService
            .getByAccount(accountId, 'employee', { includeInactive: true })
            .then((res) => fetchOptions(res.data));
        }
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to update', message: getErrorMessage(err) });
    } finally {
      setSavingFieldId(null);
    }
  };

  const handleDeleteField = async (field: CustomFieldDefinition) => {
    if (!confirm(`Remove "${field.label}"? This cannot be undone.`)) return;
    setDeletingFieldId(field.id);
    try {
      await customFieldsService.remove(field.id);
      addToast({ type: 'success', title: 'Field removed', message: `"${field.label}" removed.` });
      await fetchFields();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to remove', message: getErrorMessage(err) });
    } finally {
      setDeletingFieldId(null);
    }
  };

  // ── Select option CRUD handlers ──

  const handleAddOption = async (field: CustomFieldDefinition) => {
    const label = addOptionLabel[field.id]?.trim();
    if (!label) return;

    const autoValue = label
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^\w_]/g, '');
    setAddingOptionFieldId(field.id);
    try {
      await referenceDataService.create({
        category: `employee_${field.fieldKey}`,
        value: autoValue,
        label,
        accountId,
        isActive: true,
      });
      addToast({ type: 'success', title: 'Option added', message: `"${label}" added.` });
      setAddOptionLabel((prev) => ({ ...prev, [field.id]: '' }));
      await fetchOptions(fields);
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to add option', message: getErrorMessage(err) });
    } finally {
      setAddingOptionFieldId(null);
    }
  };

  const handleSaveOption = async () => {
    if (!editOption) return;
    setSavingOptionId(editOption.itemId);
    try {
      await referenceDataService.update(editOption.itemId, { label: editOption.label.trim() });
      addToast({ type: 'success', title: 'Option updated', message: 'Saved.' });
      setEditOption(null);
      await fetchOptions(fields);
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to update', message: getErrorMessage(err) });
    } finally {
      setSavingOptionId(null);
    }
  };

  const handleDeleteOption = async (item: ReferenceItem) => {
    if (!confirm(`Remove "${item.label}"?`)) return;
    setDeletingOptionId(item.id);
    try {
      await referenceDataService.archive(item.id);
      addToast({ type: 'success', title: 'Option removed', message: `"${item.label}" removed.` });
      await fetchOptions(fields);
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to remove', message: getErrorMessage(err) });
    } finally {
      setDeletingOptionId(null);
    }
  };

  const handleToggleOptionActive = async (item: ReferenceItem) => {
    try {
      await referenceDataService.update(item.id, { isActive: !item.isActive });
      addToast({
        type: 'success',
        title: item.isActive ? 'Option deactivated' : 'Option activated',
        message: `"${item.label}" is now ${item.isActive ? 'inactive' : 'active'}.`,
      });
      await fetchOptions(fields);
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to update', message: getErrorMessage(err) });
    }
  };

  // ── Loading / Error states ──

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
        <Button variant="outline" className="mt-4" onClick={() => void fetchFields()}>
          Try Again
        </Button>
      </div>
    );
  }

  // ── Render ──

  return (
    <div className="space-y-6">
      <p className="text-sm text-secondary-500">
        Manage custom fields used in forms across this account. Active fields appear in forms;
        inactive fields are hidden but preserved for existing records.
      </p>

      {/* ── Section: Employee Form ── */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100">
            <svg
              className="h-4 w-4 text-primary-700"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-secondary-900">Employee Form</h3>
            <p className="text-xs text-secondary-500">
              Fields shown when adding or editing employees
            </p>
          </div>
        </div>

        {/* ── Field cards ── */}
        {fields.map((field) => {
          const isEditingField = editField?.fieldId === field.id;
          const options = optionsByField[field.id] ?? [];
          const fieldUsageCount = usage.fields[field.fieldKey] ?? 0;

          return (
            <Card key={field.id} className={!field.isActive && !isEditingField ? 'opacity-50' : ''}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  {isEditingField ? (
                    <div className="flex flex-1 items-center gap-3">
                      <Input
                        value={editField.label}
                        onChange={(e) => setEditField({ ...editField, label: e.target.value })}
                        className="flex-1"
                        autoFocus
                      />
                      <NativeSelectField
                        label=""
                        value={editField.fieldType}
                        onChange={(e) =>
                          setEditField({
                            ...editField,
                            fieldType: e.target.value as 'text' | 'select',
                          })
                        }
                        className="w-32 shrink-0"
                      >
                        <option value="text">Text</option>
                        <option value="select">Dropdown</option>
                      </NativeSelectField>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={editField.isActive}
                        onClick={() =>
                          setEditField({ ...editField, isActive: !editField.isActive })
                        }
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                          editField.isActive ? 'bg-primary-600' : 'bg-secondary-300'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition-transform ${
                            editField.isActive ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                      <span className="shrink-0 text-xs text-secondary-500">
                        {editField.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">{field.label}</CardTitle>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          field.fieldType === 'select'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {field.fieldType === 'select' ? 'Dropdown' : 'Text'}
                      </span>
                      {!field.isActive && (
                        <span className="rounded-full bg-secondary-200 px-2 py-0.5 text-xs text-secondary-600">
                          Inactive
                        </span>
                      )}
                      {field.isSystem && (
                        <span className="rounded-full bg-primary-50 px-2 py-0.5 text-xs text-primary-600">
                          Default
                        </span>
                      )}
                      {fieldUsageCount > 0 && (
                        <span className="rounded-full bg-secondary-100 px-2 py-0.5 text-xs text-secondary-600">
                          {fieldUsageCount} {fieldUsageCount === 1 ? 'employee' : 'employees'}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="flex shrink-0 gap-2">
                    {isEditingField ? (
                      <>
                        <Button
                          size="sm"
                          variant="primary"
                          isLoading={savingFieldId === field.id}
                          loadingText="Saving..."
                          onClick={() => void handleSaveField()}
                        >
                          Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setEditField(null)}>
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setEditField({
                              fieldId: field.id,
                              label: field.label,
                              isActive: field.isActive,
                              fieldType: field.fieldType,
                            })
                          }
                        >
                          Edit
                        </Button>
                        {!field.isSystem && fieldUsageCount === 0 && (
                          <Button
                            size="sm"
                            variant="danger"
                            isLoading={deletingFieldId === field.id}
                            loadingText="..."
                            onClick={() => void handleDeleteField(field)}
                          >
                            Remove
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </CardHeader>

              {/* ── Select options management ── */}
              {field.fieldType === 'select' && (
                <CardContent className="space-y-3">
                  {options.length === 0 ? (
                    <p className="text-sm text-secondary-400">No options defined. Add one below.</p>
                  ) : (
                    <div className="divide-y divide-secondary-100 rounded-xl border-2 border-secondary-100">
                      {options.map((item) => {
                        const isEditingOption = editOption?.itemId === item.id;
                        const optionUsageKey = `employee_${field.fieldKey}::${item.value}`;
                        const optionUsageCount = usage.options[optionUsageKey] ?? 0;

                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-3 px-4 py-2.5 ${
                              !item.isActive && !isEditingOption ? 'opacity-50' : ''
                            }`}
                          >
                            {isEditingOption ? (
                              <Input
                                value={editOption.label}
                                onChange={(e) =>
                                  setEditOption({ ...editOption, label: e.target.value })
                                }
                                className="flex-1"
                                autoFocus
                              />
                            ) : (
                              <div className="flex flex-1 items-center gap-2">
                                <span className="text-sm text-secondary-900">{item.label}</span>
                                {!item.isActive && (
                                  <span className="rounded-full bg-secondary-200 px-1.5 py-0.5 text-[10px] text-secondary-500">
                                    Inactive
                                  </span>
                                )}
                                {optionUsageCount > 0 && (
                                  <span className="rounded-full bg-secondary-100 px-1.5 py-0.5 text-[10px] text-secondary-500">
                                    {optionUsageCount}
                                  </span>
                                )}
                              </div>
                            )}
                            <div className="flex shrink-0 gap-1.5">
                              {isEditingOption ? (
                                <>
                                  <Button
                                    size="sm"
                                    variant="primary"
                                    isLoading={savingOptionId === item.id}
                                    loadingText="..."
                                    onClick={() => void handleSaveOption()}
                                  >
                                    Save
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setEditOption(null)}
                                  >
                                    Cancel
                                  </Button>
                                </>
                              ) : (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      setEditOption({ itemId: item.id, label: item.label })
                                    }
                                  >
                                    Edit
                                  </Button>
                                  {optionUsageCount === 0 ? (
                                    <Button
                                      size="sm"
                                      variant="danger"
                                      isLoading={deletingOptionId === item.id}
                                      loadingText="..."
                                      onClick={() => void handleDeleteOption(item)}
                                    >
                                      Remove
                                    </Button>
                                  ) : (
                                    <Button
                                      size="sm"
                                      variant={item.isActive ? 'outline' : 'primary'}
                                      onClick={() => void handleToggleOptionActive(item)}
                                    >
                                      {item.isActive ? 'Deactivate' : 'Activate'}
                                    </Button>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Add option form */}
                  <div className="flex items-end gap-3 rounded-xl border-2 border-dashed border-secondary-200 p-3">
                    <Input
                      label="New Option"
                      placeholder="e.g., Engineering, Sales"
                      value={addOptionLabel[field.id] ?? ''}
                      className="flex-1"
                      onChange={(e) =>
                        setAddOptionLabel((prev) => ({ ...prev, [field.id]: e.target.value }))
                      }
                    />
                    <Button
                      size="sm"
                      variant="primary"
                      isLoading={addingOptionFieldId === field.id}
                      loadingText="Adding..."
                      disabled={!addOptionLabel[field.id]?.trim()}
                      onClick={() => void handleAddOption(field)}
                    >
                      Add Option
                    </Button>
                  </div>
                </CardContent>
              )}

              {/* Text field — no options to manage, just a note */}
              {field.fieldType === 'text' && (
                <CardContent>
                  <p className="text-sm text-secondary-400">
                    Free-text input — employees can type any value.
                  </p>
                </CardContent>
              )}
            </Card>
          );
        })}

        {/* ── Add new field form ── */}
        <Card className="border-dashed">
          <CardContent className="py-4">
            <p className="mb-3 text-sm font-medium text-secondary-700">Add Custom Field</p>
            <div className="flex items-end gap-3">
              <Input
                label="Field Name"
                placeholder="e.g., Cost Center, Team"
                value={newFieldLabel}
                className="flex-1"
                onChange={(e) => setNewFieldLabel(e.target.value)}
              />
              <NativeSelectField
                label="Type"
                value={newFieldType}
                onChange={(e) => setNewFieldType(e.target.value as 'text' | 'select')}
              >
                <option value="text">Text</option>
                <option value="select">Dropdown</option>
              </NativeSelectField>
              <Button
                size="sm"
                variant="primary"
                isLoading={isAddingField}
                loadingText="Adding..."
                disabled={!newFieldLabel.trim()}
                onClick={() => void handleAddField()}
              >
                Add Field
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
