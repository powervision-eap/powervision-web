'use client';

import { useState } from 'react';
import { Card, CardContent, Button, Input, NativeSelectField } from '@/components/ui';
import { PendingOptionsPanel } from './pending-options-panel';

interface AddFieldFormProps {
  label: string;
  fieldType: 'text' | 'select';
  isAdding: boolean;
  onLabelChange: (v: string) => void;
  onFieldTypeChange: (v: 'text' | 'select') => void;
  onSubmit: (pendingOptions: string[]) => Promise<boolean>;
}

export function AddFieldForm({
  label,
  fieldType,
  isAdding,
  onLabelChange,
  onFieldTypeChange,
  onSubmit,
}: AddFieldFormProps) {
  const [pendingOptions, setPendingOptions] = useState<string[]>([]);

  const handleTypeChange = (val: 'text' | 'select') => {
    onFieldTypeChange(val);
    if (val !== 'select') setPendingOptions([]);
  };

  const handleSubmit = async () => {
    const succeeded = await onSubmit(pendingOptions);
    if (succeeded) setPendingOptions([]);
  };

  const isDisabled = !label.trim() || (fieldType === 'select' && pendingOptions.length === 0);

  return (
    <Card className="border-dashed">
      <CardContent className="py-4">
        <p className="mb-3 text-sm font-medium text-secondary-700">Add Custom Field</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            label="Field Name"
            placeholder="e.g., Cost Center, Team"
            value={label}
            className="flex-1"
            onChange={(e) => onLabelChange(e.target.value)}
          />
          <NativeSelectField
            label="Type"
            value={fieldType}
            onChange={(e) => handleTypeChange(e.target.value as 'text' | 'select')}
            className="w-full sm:w-40"
          >
            <option value="text">Text</option>
            <option value="select">Dropdown</option>
          </NativeSelectField>
          <Button
            size="sm"
            variant="primary"
            isLoading={isAdding}
            loadingText="Adding..."
            disabled={isDisabled}
            className="w-full sm:w-auto"
            onClick={handleSubmit}
          >
            Add Field
          </Button>
        </div>

        {fieldType === 'select' && (
          <div className="mt-4">
            <PendingOptionsPanel
              options={pendingOptions}
              onAdd={(lbl) => setPendingOptions((prev) => [...prev, lbl])}
              onRemove={(idx) => setPendingOptions((prev) => prev.filter((_, i) => i !== idx))}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
