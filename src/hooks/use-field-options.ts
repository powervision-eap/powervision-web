import { useState, useEffect, useCallback, useRef } from 'react';
import { referenceDataService } from '@/lib/services';
import type { CustomFieldDefinition } from '@/lib/services/custom-fields';
import type { ReferenceItem } from '@/lib/services/reference-data';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { toAutoValue } from '@/lib/to-auto-value';
import { unwrapOne, unwrapArray } from '@/lib/unwrap-response';
import axios from 'axios';

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────

export interface EditOptionState {
  itemId: string;
  label: string;
}

interface UseFieldOptionsReturn {
  optionsByField: Record<string, ReferenceItem[]>;

  // Add option
  addOptionLabel: Record<string, string>;
  setAddOptionLabel: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  addingOptionFieldId: string | null;
  handleAddOption: (field: CustomFieldDefinition) => Promise<void>;

  // Edit option
  editOption: EditOptionState | null;
  setEditOption: (v: EditOptionState | null) => void;
  savingOptionId: string | null;
  handleSaveOption: () => Promise<void>;

  // Delete option
  deletingOptionId: string | null;
  handleDeleteOption: (item: ReferenceItem, fieldId: string) => Promise<void>;

  // Toggle active
  togglingOptionId: string | null;
  handleToggleOptionActive: (item: ReferenceItem) => Promise<void>;
}

// ────────────────────────────────────────────────────────────
// Hook
// ────────────────────────────────────────────────────────────

export function useFieldOptions(
  accountId: string,
  fields: CustomFieldDefinition[],
): UseFieldOptionsReturn {
  const { addToast } = useToast();

  const [optionsByField, setOptionsByField] = useState<Record<string, ReferenceItem[]>>({});
  const [addOptionLabel, setAddOptionLabel] = useState<Record<string, string>>({});
  const [addingOptionFieldId, setAddingOptionFieldId] = useState<string | null>(null);

  const [editOption, setEditOption] = useState<EditOptionState | null>(null);
  const [savingOptionId, setSavingOptionId] = useState<string | null>(null);
  const [deletingOptionId, setDeletingOptionId] = useState<string | null>(null);
  const [togglingOptionId, setTogglingOptionId] = useState<string | null>(null);

  // Generation counter — incremented on every optimistic write.
  // fetchOptions snapshots it before the GET; if changed on resolve the
  // response is stale and gets discarded.
  const optionsGenRef = useRef(0);

  /** Bump generation before every optimistic state write. */
  const bumpAndSet = (
    updater: (prev: Record<string, ReferenceItem[]>) => Record<string, ReferenceItem[]>,
  ) => {
    optionsGenRef.current += 1;
    setOptionsByField(updater);
  };

  // ── Fetch all select-field options ──

  const fetchOptions = useCallback(
    async (fieldDefs: CustomFieldDefinition[]) => {
      const selectFields = fieldDefs.filter((f) => f.fieldType === 'select');
      if (selectFields.length === 0) return;

      try {
        const gen = optionsGenRef.current;
        const results = await Promise.all(
          selectFields.map((f) =>
            referenceDataService
              .getByCategory(`employee_${f.fieldKey}`, accountId, undefined, {
                includeInactive: true,
              })
              .then((res) => ({
                fieldId: f.id,
                items: unwrapArray<ReferenceItem>(res.data).filter(
                  (item) => item.accountId === accountId,
                ),
              })),
          ),
        );

        if (gen !== optionsGenRef.current) return; // stale — discard

        const map: Record<string, ReferenceItem[]> = {};
        for (const { fieldId, items } of results) {
          map[fieldId] = items;
        }
        setOptionsByField((prev) => ({ ...prev, ...map }));
      } catch (err) {
        console.error('[CustomFields] Failed to fetch options:', err);
      }
    },
    [accountId],
  );

  useEffect(() => {
    if (fields.length > 0) void fetchOptions(fields);
  }, [fields, fetchOptions]);

  // ── Add option ──

  const handleAddOption = async (field: CustomFieldDefinition) => {
    const label = addOptionLabel[field.id]?.trim();
    if (!label) return;

    const autoValue = toAutoValue(label);
    if (!autoValue) {
      addToast({
        type: 'error',
        title: 'Invalid option',
        message: 'Option must contain at least one letter or number.',
      });
      return;
    }

    setAddingOptionFieldId(field.id);
    try {
      const createRes = await referenceDataService.create({
        category: `employee_${field.fieldKey}`,
        value: autoValue,
        label,
        accountId,
        isActive: true,
      });

      addToast({ type: 'success', title: 'Option added', message: `"${label}" added.` });
      setAddOptionLabel((prev) => ({ ...prev, [field.id]: '' }));

      const createdItem = unwrapOne(
        createRes.data as ReferenceItem | { data: ReferenceItem },
        'category',
      );
      bumpAndSet((prev) => ({
        ...prev,
        [field.id]: [...(prev[field.id] ?? []), createdItem],
      }));
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to add option', message: getErrorMessage(err) });
    } finally {
      setAddingOptionFieldId(null);
    }
  };

  // ── Save option ──

  const handleSaveOption = async () => {
    if (!editOption) return;
    const { itemId: updatedId, label: rawLabel } = editOption;
    const updatedLabel = rawLabel.trim();
    if (!updatedLabel) {
      addToast({
        type: 'error',
        title: 'Label required',
        message: 'Option label cannot be empty.',
      });
      return;
    }

    setSavingOptionId(updatedId);
    try {
      await referenceDataService.update(updatedId, { label: updatedLabel });
      addToast({ type: 'success', title: 'Option updated', message: 'Saved.' });

      bumpAndSet((prev) => {
        const next: Record<string, ReferenceItem[]> = {};
        for (const [fId, items] of Object.entries(prev)) {
          next[fId] = items.map((opt) =>
            opt.id === updatedId ? { ...opt, label: updatedLabel } : opt,
          );
        }
        return next;
      });
      setEditOption(null);
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to update', message: getErrorMessage(err) });
    } finally {
      setSavingOptionId(null);
    }
  };

  // ── Delete option ──

  const handleDeleteOption = async (item: ReferenceItem, fieldId: string) => {
    if (!confirm(`Remove "${item.label}"?`)) return;
    setDeletingOptionId(item.id);
    try {
      await referenceDataService.archive(item.id);
      bumpAndSet((prev) => ({
        ...prev,
        [fieldId]: (prev[fieldId] ?? []).filter((o) => o.id !== item.id),
      }));
      addToast({ type: 'success', title: 'Option removed', message: `"${item.label}" removed.` });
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

  // ── Toggle active ──

  const handleToggleOptionActive = async (item: ReferenceItem) => {
    setTogglingOptionId(item.id);
    try {
      await referenceDataService.update(item.id, { isActive: !item.isActive });
      const newActive = !item.isActive;
      addToast({
        type: 'success',
        title: newActive ? 'Option activated' : 'Option deactivated',
        message: `"${item.label}" is now ${newActive ? 'active' : 'inactive'}.`,
      });

      bumpAndSet((prev) => {
        const next: Record<string, ReferenceItem[]> = {};
        for (const [fId, items] of Object.entries(prev)) {
          next[fId] = items.map((opt) =>
            opt.id === item.id ? { ...opt, isActive: newActive } : opt,
          );
        }
        return next;
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to update', message: getErrorMessage(err) });
    } finally {
      setTogglingOptionId(null);
    }
  };

  return {
    optionsByField,
    addOptionLabel,
    setAddOptionLabel,
    addingOptionFieldId,
    handleAddOption,
    editOption,
    setEditOption,
    savingOptionId,
    handleSaveOption,
    deletingOptionId,
    handleDeleteOption,
    togglingOptionId,
    handleToggleOptionActive,
  };
}
