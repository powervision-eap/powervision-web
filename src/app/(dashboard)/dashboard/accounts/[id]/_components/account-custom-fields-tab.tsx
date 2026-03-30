'use client';

import { useState } from 'react';
import { Button } from '@/components/ui';
import { useFieldDefinitions } from '@/hooks/use-field-definitions';
import { useFieldOptions } from '@/hooks/use-field-options';
import { FieldCard } from './field-card';
import { AddFieldForm } from './add-field-form';

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────

interface AccountCustomFieldsTabProps {
  accountId: string;
}

// ────────────────────────────────────────────────────────────
// Component
// ────────────────────────────────────────────────────────────

export function AccountCustomFieldsTab({ accountId }: AccountCustomFieldsTabProps) {
  const fieldDefs = useFieldDefinitions(accountId);
  const fieldOpts = useFieldOptions(accountId, fieldDefs.fields);

  // Edit-field pending options (local to this orchestrator, cleared on cancel/save)
  const [editPendingOptions, setEditPendingOptions] = useState<string[]>([]);

  // ── Loading / Error ──

  if (fieldDefs.isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-40 animate-pulse rounded-2xl bg-secondary-100" />
        ))}
      </div>
    );
  }

  if (fieldDefs.error) {
    return (
      <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-6 text-center">
        <p className="text-danger-600">{fieldDefs.error}</p>
        <Button variant="outline" className="mt-4" onClick={() => void fieldDefs.fetchFields()}>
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

      <div className="space-y-4">
        {/* Section header */}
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

        {/* Field cards */}
        {fieldDefs.fields.map((field) => (
          <FieldCard
            key={field.id}
            field={field}
            options={fieldOpts.optionsByField[field.id] ?? []}
            usage={fieldDefs.usage}
            // Field edit
            editField={fieldDefs.editField}
            savingFieldId={fieldDefs.savingFieldId}
            deletingFieldId={fieldDefs.deletingFieldId}
            editPendingOptions={editPendingOptions}
            onEditField={(state) => {
              fieldDefs.setEditField(state);
              setEditPendingOptions([]);
            }}
            onCancelEditField={() => {
              fieldDefs.setEditField(null);
              setEditPendingOptions([]);
            }}
            onChangeEditField={(state) => {
              fieldDefs.setEditField(state);
              if (state.fieldType !== 'select') setEditPendingOptions([]);
            }}
            onSaveField={() => {
              const existingCount = (fieldOpts.optionsByField[field.id] ?? []).length;
              void fieldDefs.handleSaveField(editPendingOptions, existingCount).then((ok) => {
                if (ok) setEditPendingOptions([]);
              });
            }}
            onDeleteField={(f) => void fieldDefs.handleDeleteField(f)}
            onAddPendingOption={(label) =>
              setEditPendingOptions((prev) => (prev.includes(label) ? prev : [...prev, label]))
            }
            onRemovePendingOption={(idx) =>
              setEditPendingOptions((prev) => prev.filter((_, i) => i !== idx))
            }
            // Option CRUD
            addOptionLabel={fieldOpts.addOptionLabel[field.id] ?? ''}
            addingOptionFieldId={fieldOpts.addingOptionFieldId}
            editOption={fieldOpts.editOption}
            savingOptionId={fieldOpts.savingOptionId}
            deletingOptionId={fieldOpts.deletingOptionId}
            togglingOptionId={fieldOpts.togglingOptionId}
            onAddOptionLabelChange={(v) =>
              fieldOpts.setAddOptionLabel((prev) => ({ ...prev, [field.id]: v }))
            }
            onAddOption={(f) => void fieldOpts.handleAddOption(f)}
            onEditOption={(opt) => fieldOpts.setEditOption(opt)}
            onCancelEditOption={() => fieldOpts.setEditOption(null)}
            onSaveOption={() => void fieldOpts.handleSaveOption()}
            onDeleteOption={(item, fId) => void fieldOpts.handleDeleteOption(item, fId)}
            onToggleOptionActive={(item) => void fieldOpts.handleToggleOptionActive(item)}
            onEditOptionLabelChange={(label) => {
              if (fieldOpts.editOption) {
                fieldOpts.setEditOption({ ...fieldOpts.editOption, label });
              }
            }}
          />
        ))}

        {/* Add field form */}
        <AddFieldForm
          label={fieldDefs.newFieldLabel}
          fieldType={fieldDefs.newFieldType}
          isAdding={fieldDefs.isAddingField}
          onLabelChange={fieldDefs.setNewFieldLabel}
          onFieldTypeChange={fieldDefs.setNewFieldType}
          onSubmit={(pendingOptions) => fieldDefs.handleAddField(pendingOptions)}
        />
      </div>
    </div>
  );
}
