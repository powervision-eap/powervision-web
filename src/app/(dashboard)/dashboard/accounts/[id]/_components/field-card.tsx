'use client';

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  NativeSelectField,
} from '@/components/ui';
import type { CustomFieldDefinition, FieldUsageCounts } from '@/lib/services/custom-fields';
import type { ReferenceItem } from '@/lib/services/reference-data';
import type { EditFieldState } from '@/hooks/use-field-definitions';
import type { EditOptionState } from '@/hooks/use-field-options';
import { OptionRow } from './option-row';
import { PendingOptionsPanel } from './pending-options-panel';

// ────────────────────────────────────────────────────────────
// Props
// ────────────────────────────────────────────────────────────

interface FieldCardProps {
  field: CustomFieldDefinition;
  options: ReferenceItem[];
  usage: FieldUsageCounts;

  // Field edit
  editField: EditFieldState | null;
  savingFieldId: string | null;
  deletingFieldId: string | null;
  editPendingOptions: string[];
  onEditField: (state: EditFieldState) => void;
  onCancelEditField: () => void;
  onChangeEditField: (state: EditFieldState) => void;
  onSaveField: () => void;
  onDeleteField: (field: CustomFieldDefinition) => void;
  onAddPendingOption: (label: string) => void;
  onRemovePendingOption: (index: number) => void;

  // Option CRUD
  addOptionLabel: string;
  addingOptionFieldId: string | null;
  editOption: EditOptionState | null;
  savingOptionId: string | null;
  deletingOptionId: string | null;
  togglingOptionId: string | null;
  onAddOptionLabelChange: (value: string) => void;
  onAddOption: (field: CustomFieldDefinition) => void;
  onEditOption: (opt: EditOptionState) => void;
  onCancelEditOption: () => void;
  onSaveOption: () => void;
  onDeleteOption: (item: ReferenceItem, fieldId: string) => void;
  onToggleOptionActive: (item: ReferenceItem) => void;
  onEditOptionLabelChange: (label: string) => void;
}

// ────────────────────────────────────────────────────────────
// Component
// ────────────────────────────────────────────────────────────

export function FieldCard({
  field,
  options,
  usage,
  editField,
  savingFieldId,
  deletingFieldId,
  editPendingOptions,
  onEditField,
  onCancelEditField,
  onChangeEditField,
  onSaveField,
  onDeleteField,
  onAddPendingOption,
  onRemovePendingOption,
  addOptionLabel,
  addingOptionFieldId,
  editOption,
  savingOptionId,
  deletingOptionId,
  togglingOptionId,
  onAddOptionLabelChange,
  onAddOption,
  onEditOption,
  onCancelEditOption,
  onSaveOption,
  onDeleteOption,
  onToggleOptionActive,
  onEditOptionLabelChange,
}: FieldCardProps) {
  const isEditing = editField?.fieldId === field.id;
  const fieldUsageCount = usage.fields[field.fieldKey] ?? 0;

  return (
    <Card
      className={!field.isActive && !isEditing ? 'border-secondary-200 bg-secondary-50/40' : ''}
    >
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {isEditing ? (
            <FieldEditForm
              editField={editField}
              savingFieldId={savingFieldId}
              fieldId={field.id}
              optionsCount={options.length}
              editPendingOptions={editPendingOptions}
              onChange={onChangeEditField}
              onSave={onSaveField}
              onCancel={onCancelEditField}
              onAddPendingOption={onAddPendingOption}
              onRemovePendingOption={onRemovePendingOption}
            />
          ) : (
            <FieldViewHeader
              field={field}
              fieldUsageCount={fieldUsageCount}
              deletingFieldId={deletingFieldId}
              onEdit={() =>
                onEditField({
                  fieldId: field.id,
                  label: field.label,
                  isActive: field.isActive,
                  fieldType: field.fieldType,
                })
              }
              onDelete={() => onDeleteField(field)}
            />
          )}
        </div>
      </CardHeader>

      {/* ── Select options ── */}
      {field.fieldType === 'select' && (
        <CardContent className="space-y-3">
          {options.length === 0 ? (
            <p className="text-sm text-secondary-400">No options defined. Add one below.</p>
          ) : (
            <div className="divide-y divide-secondary-100 rounded-xl border-2 border-secondary-100">
              {options.map((item) => (
                <OptionRow
                  key={item.id}
                  item={item}
                  fieldId={field.id}
                  fieldKey={field.fieldKey}
                  optionUsageCount={usage.options[`employee_${field.fieldKey}::${item.value}`] ?? 0}
                  editOption={editOption}
                  savingOptionId={savingOptionId}
                  deletingOptionId={deletingOptionId}
                  togglingOptionId={togglingOptionId}
                  onEdit={onEditOption}
                  onCancelEdit={onCancelEditOption}
                  onSave={onSaveOption}
                  onDelete={onDeleteOption}
                  onToggleActive={onToggleOptionActive}
                  onEditLabelChange={onEditOptionLabelChange}
                />
              ))}
            </div>
          )}

          {/* Add option form */}
          <div className="flex items-end gap-3 rounded-xl border-2 border-dashed border-secondary-200 p-3">
            <Input
              label="New Option"
              placeholder="e.g., Engineering, Sales"
              value={addOptionLabel}
              className="flex-1"
              onChange={(e) => onAddOptionLabelChange(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === 'Enter' &&
                  addOptionLabel.trim() &&
                  addingOptionFieldId !== field.id
                ) {
                  e.preventDefault();
                  onAddOption(field);
                }
              }}
            />
            <Button
              size="sm"
              variant="primary"
              isLoading={addingOptionFieldId === field.id}
              loadingText="Adding..."
              disabled={!addOptionLabel.trim()}
              onClick={() => onAddOption(field)}
            >
              Add Option
            </Button>
          </div>
        </CardContent>
      )}

      {/* Text field note */}
      {field.fieldType === 'text' && (
        <CardContent>
          <p className="text-sm text-secondary-400">
            Free-text input — employees can type any value.
          </p>
        </CardContent>
      )}
    </Card>
  );
}

// ────────────────────────────────────────────────────────────
// Sub-components (file-private, not exported)
// ────────────────────────────────────────────────────────────

function FieldViewHeader({
  field,
  fieldUsageCount,
  deletingFieldId,
  onEdit,
  onDelete,
}: {
  field: CustomFieldDefinition;
  fieldUsageCount: number;
  deletingFieldId: string | null;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <>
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
      <div className="flex shrink-0 gap-2">
        <Button size="sm" variant="outline" onClick={onEdit}>
          Edit
        </Button>
        {!field.isSystem && fieldUsageCount === 0 && (
          <Button
            size="sm"
            variant="danger"
            isLoading={deletingFieldId === field.id}
            loadingText="..."
            onClick={onDelete}
          >
            Remove
          </Button>
        )}
      </div>
    </>
  );
}

function FieldEditForm({
  editField,
  savingFieldId,
  fieldId,
  optionsCount,
  editPendingOptions,
  onChange,
  onSave,
  onCancel,
  onAddPendingOption,
  onRemovePendingOption,
}: {
  editField: EditFieldState;
  savingFieldId: string | null;
  fieldId: string;
  optionsCount: number;
  editPendingOptions: string[];
  onChange: (state: EditFieldState) => void;
  onSave: () => void;
  onCancel: () => void;
  onAddPendingOption: (label: string) => void;
  onRemovePendingOption: (index: number) => void;
}) {
  const showPendingPanel = editField.fieldType === 'select' && optionsCount === 0;

  return (
    <div className="flex flex-1 flex-col gap-3">
      {/* Row 1: Name + Type */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          value={editField.label}
          onChange={(e) => onChange({ ...editField, label: e.target.value })}
          className="flex-1"
          autoFocus
        />
        <NativeSelectField
          label=""
          value={editField.fieldType}
          onChange={(e) =>
            onChange({ ...editField, fieldType: e.target.value as 'text' | 'select' })
          }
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
          onClick={() => onChange({ ...editField, isActive: !editField.isActive })}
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
            isLoading={savingFieldId === fieldId}
            loadingText="Saving..."
            disabled={
              editField.fieldType === 'select' &&
              optionsCount === 0 &&
              editPendingOptions.length === 0
            }
            onClick={onSave}
          >
            Save
          </Button>
          <Button size="sm" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>

      {/* Pending options panel when switching to dropdown with no existing options */}
      {showPendingPanel && (
        <PendingOptionsPanel
          options={editPendingOptions}
          onAdd={onAddPendingOption}
          onRemove={onRemovePendingOption}
        />
      )}
    </div>
  );
}
