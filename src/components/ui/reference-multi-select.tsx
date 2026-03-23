'use client';

import { useState, useEffect } from 'react';
import { referenceDataService, ReferenceItem } from '@/lib/services/reference-data';
import { cn } from '@/lib/cn';
import { Label } from './input';

export interface ReferenceMultiSelectProps {
  /** Reference data category to load (e.g. `specialization`, `language`) */
  category: string;
  selected: string[];
  onChange: (selected: string[]) => void;
  label?: string;
  hint?: string;
  disabled?: boolean;
}

/**
 * Toggle-chip multi-select backed by the Reference Data API.
 * Fetches active items for `category` on mount and renders them as
 * toggle buttons — consistent with the specialties/languages pattern
 * in the existing provider form.
 */
export function ReferenceMultiSelect({
  category,
  selected,
  onChange,
  label,
  hint,
  disabled,
}: ReferenceMultiSelectProps) {
  const [items, setItems] = useState<ReferenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    if (disabled) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setLoading(true);
    setFetchError(null);

    referenceDataService
      .getByCategory(category, undefined, controller.signal)
      .then((res) => {
        // The API endpoint already filters isActive: true server-side — no client filter needed.
        setItems(res.data.data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string }).name !== 'CanceledError') {
          setFetchError('Failed to load options');
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [category, disabled]);

  const toggle = (value: string) => {
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);
  };

  return (
    <div className="w-full">
      {label && <Label>{label}</Label>}
      {hint && <p className="mb-3 text-sm text-secondary-500">{hint}</p>}

      {loading && (
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-9 w-24 animate-pulse rounded-xl bg-secondary-100" />
          ))}
        </div>
      )}

      {fetchError && <p className="text-sm text-danger-600">{fetchError}</p>}

      {!loading && !fetchError && (
        <div className="flex flex-wrap gap-2">
          {items.length === 0 && <p className="text-sm text-secondary-500">No options available</p>}
          {items.map((item) => {
            const isSelected = selected.includes(item.value);
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => toggle(item.value)}
                className={cn(
                  'rounded-xl border-2 px-4 py-2 text-sm font-medium transition-all duration-200',
                  isSelected
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-secondary-200 text-secondary-700 hover:border-secondary-300',
                  disabled && 'cursor-not-allowed opacity-50',
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
