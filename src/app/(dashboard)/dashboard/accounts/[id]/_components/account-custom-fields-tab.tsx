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
import axios from 'axios';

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

  // Inline dropdown options for the "Add new field" form
  const [pendingOptions, setPendingOptions] = useState<string[]>([]);
  const [pendingOptionInput, setPendingOptionInput] = useState('');

  // Inline dropdown options for the "Edit field" form (when switching type to dropdown)
  const [editPendingOptions, setEditPendingOptions] = useState<string[]>([]);
  const [editPendingOptionInput, setEditPendingOptionInput] = useState('');

  // Edit option state
  const [editOption, setEditOption] = useState<EditOptionState | null>(null);
  const [savingOptionId, setSavingOptionId] = useState<string | null>(null);
  const [deletingOptionId, setDeletingOptionId] = useState<string | null>(null);

  // ── Fetch field definitions ──
  const fetchFields = useCallback(
    async (showSkeleton = false) => {
      if (showSkeleton) setIsLoading(true);
      setError(null);
      try {
        const [defsRes, usageRes] = await Promise.all([
          customFieldsService.getByAccount(accountId, 'employee', { includeInactive: true }),
          customFieldsService.getUsage(accountId),
        ]);
        // Backend TransformInterceptor wraps responses in { data: ... } but the
        // service generic types it as T directly. Defensive unwrap handles both shapes.
        const rawDefs = defsRes.data as CustomFieldDefinition[] | { data: CustomFieldDefinition[] };
        setFields(Array.isArray(rawDefs) ? rawDefs : (rawDefs.data ?? []));
        const rawUsage = usageRes.data as FieldUsageCounts | { data: FieldUsageCounts };
        setUsage('fields' in rawUsage ? rawUsage : (rawUsage as { data: FieldUsageCounts }).data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    },
    [accountId],
  );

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
              .then((res) => {
                // Defensive unwrap: TransformInterceptor may double-wrap the response
                const raw = res.data as
                  | { data: ReferenceItem[] }
                  | { data: { data: ReferenceItem[] } };
                const items = Array.isArray(raw.data)
                  ? raw.data
                  : ((raw.data as { data: ReferenceItem[] }).data ?? []);
                return {
                  fieldId: f.id,
                  items: items.filter((item: ReferenceItem) => item.accountId === accountId),
                };
              }),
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
    void fetchFields(true); // Show skeleton on initial load only
  }, [fetchFields]);

  useEffect(() => {
    if (fields.length > 0) void fetchOptions(fields);
  }, [fields, fetchOptions]);

  // ── Field CRUD handlers ──

  const handleAddField = async () => {
    if (!newFieldLabel.trim()) return;
    // Dropdown fields require at least one option
    if (newFieldType === 'select' && pendingOptions.length === 0) return;
    setIsAddingField(true);
    try {
      const created = await customFieldsService.create({
        accountId,
        label: newFieldLabel.trim(),
        fieldType: newFieldType,
        formTarget: 'employee',
      });

      // If dropdown, create all pending options for the new field
      if (newFieldType === 'select' && pendingOptions.length > 0) {
        // Backend TransformInterceptor wraps response in { data: ... }
        const raw = created.data as CustomFieldDefinition | { data: CustomFieldDefinition };
        const fieldDef = 'fieldKey' in raw ? raw : (raw as { data: CustomFieldDefinition }).data;

        await Promise.all(
          pendingOptions.map((label) => {
            const autoValue = label
              .toLowerCase()
              .replace(/\s+/g, '_')
              .replace(/[^\w_]/g, '');
            return referenceDataService.create({
              category: `employee_${fieldDef.fieldKey}`,
              value: autoValue,
              label,
              accountId,
              isActive: true,
            });
          }),
        );
      }

      addToast({
        type: 'success',
        title: 'Field added',
        message: `"${newFieldLabel.trim()}" added${newFieldType === 'select' ? ` with ${pendingOptions.length} option${pendingOptions.length === 1 ? '' : 's'}` : ''}.`,
      });
      setNewFieldLabel('');
      setNewFieldType('text');
      setPendingOptions([]);
      setPendingOptionInput('');
      await fetchFields();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to add field', message: getErrorMessage(err) });
    } finally {
      setIsAddingField(false);
    }
  };

  const handleSaveField = async () => {
    if (!editField) return;

    // If switching to dropdown and no existing options, require at least one pending option
    const existingOptions = optionsByField[editField.fieldId] ?? [];
    const switchingToDropdown = editField.fieldType === 'select' && existingOptions.length === 0;
    if (switchingToDropdown && editPendingOptions.length === 0) {
      addToast({
        type: 'error',
        title: 'Options required',
        message: 'Add at least one dropdown option before saving.',
      });
      return;
    }

    setSavingFieldId(editField.fieldId);
    try {
      await customFieldsService.update(editField.fieldId, {
        label: editField.label.trim(),
        isActive: editField.isActive,
        fieldType: editField.fieldType,
      });

      // Create pending options if switching to dropdown
      if (editField.fieldType === 'select' && editPendingOptions.length > 0) {
        // Find the field to get fieldKey
        const fieldDef = fields.find((f) => f.id === editField.fieldId);
        if (fieldDef) {
          await Promise.all(
            editPendingOptions.map((label) => {
              const autoValue = label
                .toLowerCase()
                .replace(/\s+/g, '_')
                .replace(/[^\w_]/g, '');
              return referenceDataService.create({
                category: `employee_${fieldDef.fieldKey}`,
                value: autoValue,
                label,
                accountId,
                isActive: true,
              });
            }),
          );
        }
      }

      const optionCount = editPendingOptions.length;
      addToast({
        type: 'success',
        title: 'Field updated',
        message:
          optionCount > 0
            ? `Changes saved with ${optionCount} new option${optionCount === 1 ? '' : 's'}.`
            : 'Changes saved.',
      });
      setEditField(null);
      setEditPendingOptions([]);
      setEditPendingOptionInput('');
      await fetchFields();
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
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        addToast({
          type: 'error',
          title: 'Field In Use',
          message: 'This field has employee data and cannot be deleted. Deactivate it instead.',
        });
      } else {
        addToast({ type: 'error', title: 'Failed to remove', message: getErrorMessage(err) });
      }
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
      // Refetch options to sync with backend (optimistic add not needed — toast confirms)
      await fetchOptions(fields).catch(() => {
        // If refetch fails, force a full reload to sync
        void fetchFields();
      });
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

  const handleDeleteOption = async (item: ReferenceItem, fieldId: string) => {
    if (!confirm(`Remove "${item.label}"?`)) return;
    setDeletingOptionId(item.id);
    try {
      await referenceDataService.archive(item.id);
      // Optimistically remove the item from local state immediately
      setOptionsByField((prev) => ({
        ...prev,
        [fieldId]: (prev[fieldId] ?? []).filter((o) => o.id !== item.id),
      }));
      addToast({ type: 'success', title: 'Option removed', message: `"${item.label}" removed.` });
      // Also refetch to sync with backend
      await fetchOptions(fields);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        addToast({
          type: 'error',
          title: 'Option In Use',
          message: 'This option is used by employees and cannot be deleted. Deactivate it instead.',
        });
      } else {
        addToast({ type: 'error', title: 'Failed to remove', message: getErrorMessage(err) });
      }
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

      {/* ── Section: Employee Demographics ── */}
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
            <h3 className="text-sm font-semibold text-secondary-900">Employee Demographics</h3>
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
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  {isEditingField ? (
                    <div className="flex flex-1 flex-col gap-3">
                      {/* Row 1: Name + Type */}
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <Input
                          value={editField.label}
                          onChange={(e) => setEditField({ ...editField, label: e.target.value })}
                          className="flex-1"
                          autoFocus
                        />
                        <NativeSelectField
                          label=""
                          value={editField.fieldType}
                          onChange={(e) => {
                            const val = e.target.value as 'text' | 'select';
                            setEditField({ ...editField, fieldType: val });
                            if (val !== 'select') {
                              setEditPendingOptions([]);
                              setEditPendingOptionInput('');
                            }
                          }}
                          className="w-full sm:w-32 sm:shrink-0"
                        >
                          <option value="text">Text</option>
                          <option value="select">Dropdown</option>
                        </NativeSelectField>
                      </div>
                      {/* Row 2: Active toggle + Save/Cancel */}
                      <div className="flex items-center gap-3">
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
                        <div className="ml-auto flex gap-2">
                          <Button
                            size="sm"
                            variant="primary"
                            isLoading={savingFieldId === field.id}
                            loadingText="Saving..."
                            disabled={
                              editField.fieldType === 'select' &&
                              (optionsByField[field.id] ?? []).length === 0 &&
                              editPendingOptions.length === 0
                            }
                            onClick={() => void handleSaveField()}
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditField(null);
                              setEditPendingOptions([]);
                              setEditPendingOptionInput('');
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>

                      {/* Inline options panel — when switching to Dropdown and no existing options */}
                      {editField.fieldType === 'select' &&
                        (optionsByField[field.id] ?? []).length === 0 && (
                          <div className="rounded-xl border-2 border-secondary-100 p-4">
                            <p className="mb-2 text-sm font-medium text-secondary-700">
                              Dropdown Options{' '}
                              <span className="font-normal text-secondary-400">
                                (at least 1 required)
                              </span>
                            </p>

                            {editPendingOptions.length > 0 && (
                              <div className="mb-3 divide-y divide-secondary-100 rounded-lg border border-secondary-100">
                                {editPendingOptions.map((opt, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between px-3 py-2"
                                  >
                                    <span className="text-sm text-secondary-900">{opt}</span>
                                    <button
                                      type="button"
                                      className="text-xs text-danger-500 hover:text-danger-700"
                                      onClick={() =>
                                        setEditPendingOptions((prev) =>
                                          prev.filter((_, i) => i !== idx),
                                        )
                                      }
                                    >
                                      Remove
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="flex items-end gap-2">
                              <Input
                                label=""
                                placeholder="e.g., Engineering, Sales, HR"
                                value={editPendingOptionInput}
                                className="flex-1"
                                onChange={(e) => setEditPendingOptionInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && editPendingOptionInput.trim()) {
                                    e.preventDefault();
                                    const trimmed = editPendingOptionInput.trim();
                                    if (!editPendingOptions.includes(trimmed)) {
                                      setEditPendingOptions((prev) => [...prev, trimmed]);
                                    }
                                    setEditPendingOptionInput('');
                                  }
                                }}
                              />
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={!editPendingOptionInput.trim()}
                                onClick={() => {
                                  const trimmed = editPendingOptionInput.trim();
                                  if (trimmed && !editPendingOptions.includes(trimmed)) {
                                    setEditPendingOptions((prev) => [...prev, trimmed]);
                                  }
                                  setEditPendingOptionInput('');
                                }}
                              >
                                Add
                              </Button>
                            </div>
                          </div>
                        )}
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
                  {/* Action buttons — only shown when NOT editing (Save/Cancel are inline above) */}
                  {!isEditingField && (
                    <div className="flex shrink-0 gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditField({
                            fieldId: field.id,
                            label: field.label,
                            isActive: field.isActive,
                            fieldType: field.fieldType,
                          });
                          setEditPendingOptions([]);
                          setEditPendingOptionInput('');
                        }}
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
                    </div>
                  )}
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
                                      onClick={() => void handleDeleteOption(item, field.id)}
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
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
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
                onChange={(e) => {
                  const val = e.target.value as 'text' | 'select';
                  setNewFieldType(val);
                  // Reset pending options when switching away from dropdown
                  if (val !== 'select') {
                    setPendingOptions([]);
                    setPendingOptionInput('');
                  }
                }}
                className="w-full sm:w-40"
              >
                <option value="text">Text</option>
                <option value="select">Dropdown</option>
              </NativeSelectField>
              <Button
                size="sm"
                variant="primary"
                isLoading={isAddingField}
                loadingText="Adding..."
                disabled={
                  !newFieldLabel.trim() ||
                  (newFieldType === 'select' && pendingOptions.length === 0)
                }
                className="w-full sm:w-auto"
                onClick={() => void handleAddField()}
              >
                Add Field
              </Button>
            </div>

            {/* Inline dropdown options — shown when "Dropdown" type is selected */}
            {newFieldType === 'select' && (
              <div className="mt-4 rounded-xl border-2 border-secondary-100 p-4">
                <p className="mb-2 text-sm font-medium text-secondary-700">
                  Dropdown Options{' '}
                  <span className="font-normal text-secondary-400">(at least 1 required)</span>
                </p>

                {/* List of added options */}
                {pendingOptions.length > 0 && (
                  <div className="mb-3 divide-y divide-secondary-100 rounded-lg border border-secondary-100">
                    {pendingOptions.map((opt, idx) => (
                      <div key={idx} className="flex items-center justify-between px-3 py-2">
                        <span className="text-sm text-secondary-900">{opt}</span>
                        <button
                          type="button"
                          className="text-xs text-danger-500 hover:text-danger-700"
                          onClick={() =>
                            setPendingOptions((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Input to add a new option */}
                <div className="flex items-end gap-2">
                  <Input
                    label=""
                    placeholder="e.g., Engineering, Sales, HR"
                    value={pendingOptionInput}
                    className="flex-1"
                    onChange={(e) => setPendingOptionInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && pendingOptionInput.trim()) {
                        e.preventDefault();
                        const trimmed = pendingOptionInput.trim();
                        if (!pendingOptions.includes(trimmed)) {
                          setPendingOptions((prev) => [...prev, trimmed]);
                        }
                        setPendingOptionInput('');
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!pendingOptionInput.trim()}
                    onClick={() => {
                      const trimmed = pendingOptionInput.trim();
                      if (trimmed && !pendingOptions.includes(trimmed)) {
                        setPendingOptions((prev) => [...prev, trimmed]);
                      }
                      setPendingOptionInput('');
                    }}
                  >
                    Add
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
