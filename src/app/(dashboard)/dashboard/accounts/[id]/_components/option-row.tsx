'use client';

import { Button, Input } from '@/components/ui';
import type { ReferenceItem } from '@/lib/services/reference-data';
import type { EditOptionState } from '@/hooks/use-field-options';

interface OptionRowProps {
  item: ReferenceItem;
  fieldId: string;
  fieldKey: string;
  optionUsageCount: number;
  editOption: EditOptionState | null;
  savingOptionId: string | null;
  deletingOptionId: string | null;
  togglingOptionId: string | null;
  onEdit: (opt: EditOptionState) => void;
  onCancelEdit: () => void;
  onSave: () => void;
  onDelete: (item: ReferenceItem, fieldId: string) => void;
  onToggleActive: (item: ReferenceItem) => void;
  onEditLabelChange: (label: string) => void;
}

export function OptionRow({
  item,
  fieldId,
  optionUsageCount,
  editOption,
  savingOptionId,
  deletingOptionId,
  togglingOptionId,
  onEdit,
  onCancelEdit,
  onSave,
  onDelete,
  onToggleActive,
  onEditLabelChange,
}: OptionRowProps) {
  const isEditing = editOption?.itemId === item.id;

  return (
    <div
      className={`flex items-center justify-between gap-3 px-4 py-2.5 ${
        !item.isActive && !isEditing ? 'opacity-50' : ''
      }`}
    >
      {/* ── Label / edit input ── */}
      {isEditing ? (
        <Input
          value={editOption.label}
          onChange={(e) => onEditLabelChange(e.target.value)}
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

      {/* ── Action buttons ── */}
      <div className="flex shrink-0 gap-1.5">
        {isEditing ? (
          <>
            <Button
              size="sm"
              variant="primary"
              isLoading={savingOptionId === item.id}
              loadingText="..."
              onClick={onSave}
            >
              Save
            </Button>
            <Button size="sm" variant="outline" onClick={onCancelEdit}>
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onEdit({ itemId: item.id, label: item.label })}
            >
              Edit
            </Button>
            {optionUsageCount === 0 ? (
              <Button
                size="sm"
                variant="danger"
                isLoading={deletingOptionId === item.id}
                loadingText="..."
                onClick={() => onDelete(item, fieldId)}
              >
                Remove
              </Button>
            ) : (
              <Button
                size="sm"
                variant={item.isActive ? 'outline' : 'primary'}
                isLoading={togglingOptionId === item.id}
                loadingText="..."
                onClick={() => onToggleActive(item)}
              >
                {item.isActive ? 'Deactivate' : 'Activate'}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
