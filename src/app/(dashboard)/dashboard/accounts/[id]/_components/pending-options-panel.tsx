'use client';

import { useState } from 'react';
import { Button, Input } from '@/components/ui';

interface PendingOptionsPanelProps {
  options: string[];
  onAdd: (label: string) => void;
  onRemove: (index: number) => void;
}

/**
 * Inline panel for collecting dropdown options before a field is saved.
 * Shared by the "Add Custom Field" and "Edit Field → switch to Dropdown" flows.
 */
export function PendingOptionsPanel({ options, onAdd, onRemove }: PendingOptionsPanelProps) {
  const [input, setInput] = useState('');

  const addOption = () => {
    const trimmed = input.trim();
    if (trimmed && !options.includes(trimmed)) {
      onAdd(trimmed);
    }
    setInput('');
  };

  return (
    <div className="rounded-xl border-2 border-secondary-100 p-4">
      <p className="mb-2 text-sm font-medium text-secondary-700">
        Dropdown Options{' '}
        <span className="font-normal text-secondary-400">(at least 1 required)</span>
      </p>

      {options.length > 0 && (
        <div className="mb-3 divide-y divide-secondary-100 rounded-lg border border-secondary-100">
          {options.map((opt, idx) => (
            <div key={idx} className="flex items-center justify-between px-3 py-2">
              <span className="text-sm text-secondary-900">{opt}</span>
              <button
                type="button"
                className="text-xs text-danger-500 hover:text-danger-700"
                onClick={() => onRemove(idx)}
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
          value={input}
          className="flex-1"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && input.trim()) {
              e.preventDefault();
              addOption();
            }
          }}
        />
        <Button size="sm" variant="outline" disabled={!input.trim()} onClick={addOption}>
          Add
        </Button>
      </div>
    </div>
  );
}
