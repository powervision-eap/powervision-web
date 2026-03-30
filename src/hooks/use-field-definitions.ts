import { useState, useEffect, useCallback } from 'react';
import { customFieldsService } from '@/lib/services';
import type { CustomFieldDefinition, FieldUsageCounts } from '@/lib/services/custom-fields';
import { referenceDataService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { toAutoValue } from '@/lib/to-auto-value';
import { unwrapOne } from '@/lib/unwrap-response';
import axios from 'axios';

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────

export interface EditFieldState {
  fieldId: string;
  label: string;
  isActive: boolean;
  fieldType: 'text' | 'select';
}

interface UseFieldDefinitionsReturn {
  fields: CustomFieldDefinition[];
  usage: FieldUsageCounts;
  isLoading: boolean;
  error: string | null;
  fetchFields: (showSkeleton?: boolean) => Promise<void>;

  // Add field
  newFieldLabel: string;
  setNewFieldLabel: (v: string) => void;
  newFieldType: 'text' | 'select';
  setNewFieldType: (v: 'text' | 'select') => void;
  isAddingField: boolean;
  handleAddField: (pendingOptions: string[]) => Promise<boolean>;

  // Edit field
  editField: EditFieldState | null;
  setEditField: (v: EditFieldState | null) => void;
  savingFieldId: string | null;
  handleSaveField: (editPendingOptions: string[], existingOptionsCount: number) => Promise<boolean>;

  // Delete field
  deletingFieldId: string | null;
  handleDeleteField: (field: CustomFieldDefinition) => Promise<void>;
}

// ────────────────────────────────────────────────────────────
// Hook
// ────────────────────────────────────────────────────────────

export function useFieldDefinitions(accountId: string): UseFieldDefinitionsReturn {
  const { addToast } = useToast();

  const [fields, setFields] = useState<CustomFieldDefinition[]>([]);
  const [usage, setUsage] = useState<FieldUsageCounts>({ fields: {}, options: {} });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<'text' | 'select'>('text');
  const [isAddingField, setIsAddingField] = useState(false);

  const [editField, setEditField] = useState<EditFieldState | null>(null);
  const [savingFieldId, setSavingFieldId] = useState<string | null>(null);
  const [deletingFieldId, setDeletingFieldId] = useState<string | null>(null);

  // ── Fetch ──

  const fetchFields = useCallback(
    async (showSkeleton = false) => {
      if (showSkeleton) setIsLoading(true);
      setError(null);
      try {
        const [defsRes, usageRes] = await Promise.all([
          customFieldsService.getByAccount(accountId, 'employee', { includeInactive: true }),
          customFieldsService.getUsage(accountId),
        ]);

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

  useEffect(() => {
    void fetchFields(true);
  }, [fetchFields]);

  // ── Helpers ──

  /** Create reference-data options for a field's category. */
  const createFieldOptions = async (fieldKey: string, labels: string[]) => {
    await Promise.all(
      labels.map((label) =>
        referenceDataService.create({
          category: `employee_${fieldKey}`,
          value: toAutoValue(label),
          label,
          accountId,
          isActive: true,
        }),
      ),
    );
  };

  // ── Add field ──

  const handleAddField = async (pendingOptions: string[]): Promise<boolean> => {
    if (!newFieldLabel.trim()) return false;
    if (newFieldType === 'select' && pendingOptions.length === 0) return false;
    setIsAddingField(true);
    try {
      const created = await customFieldsService.create({
        accountId,
        label: newFieldLabel.trim(),
        fieldType: newFieldType,
        formTarget: 'employee',
      });

      if (newFieldType === 'select' && pendingOptions.length > 0) {
        const fieldDef = unwrapOne(
          created.data as CustomFieldDefinition | { data: CustomFieldDefinition },
          'fieldKey',
        );
        await createFieldOptions(fieldDef.fieldKey, pendingOptions);
      }

      const optionSuffix =
        newFieldType === 'select'
          ? ` with ${pendingOptions.length} option${pendingOptions.length === 1 ? '' : 's'}`
          : '';
      addToast({
        type: 'success',
        title: 'Field added',
        message: `"${newFieldLabel.trim()}" added${optionSuffix}.`,
      });
      setNewFieldLabel('');
      setNewFieldType('text');
      await fetchFields();
      return true;
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to add field', message: getErrorMessage(err) });
      return false;
    } finally {
      setIsAddingField(false);
    }
  };

  // ── Save field ──

  const handleSaveField = async (
    editPendingOptions: string[],
    existingOptionsCount: number,
  ): Promise<boolean> => {
    if (!editField) return false;
    if (!editField.label.trim()) {
      addToast({ type: 'error', title: 'Label required', message: 'Field name cannot be empty.' });
      return false;
    }

    // Guard: switching to dropdown requires at least one option
    const switchingToDropdown = editField.fieldType === 'select' && existingOptionsCount === 0;
    if (switchingToDropdown && editPendingOptions.length === 0) {
      addToast({
        type: 'error',
        title: 'Options required',
        message: 'Add at least one dropdown option before saving.',
      });
      return false;
    }

    setSavingFieldId(editField.fieldId);
    try {
      await customFieldsService.update(editField.fieldId, {
        label: editField.label.trim(),
        isActive: editField.isActive,
        fieldType: editField.fieldType,
      });

      if (editField.fieldType === 'select' && editPendingOptions.length > 0) {
        const fieldDef = fields.find((f) => f.id === editField.fieldId);
        if (fieldDef) {
          await createFieldOptions(fieldDef.fieldKey, editPendingOptions);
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
      await fetchFields();
      return true;
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to update', message: getErrorMessage(err) });
      return false;
    } finally {
      setSavingFieldId(null);
    }
  };

  // ── Delete field ──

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

  return {
    fields,
    usage,
    isLoading,
    error,
    fetchFields,
    newFieldLabel,
    setNewFieldLabel,
    newFieldType,
    setNewFieldType,
    isAddingField,
    handleAddField,
    editField,
    setEditField,
    savingFieldId,
    handleSaveField,
    deletingFieldId,
    handleDeleteField,
  };
}
