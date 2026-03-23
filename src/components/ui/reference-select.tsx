'use client';

import { useState, useEffect } from 'react';
import { referenceDataService, ReferenceItem } from '@/lib/services/reference-data';
import { NativeSelectField } from './native-select';

export interface ReferenceSelectProps {
  /** Reference data category to load (e.g. `license_type`, `specialization`) */
  category: string;
  value: string;
  onValueChange: (value: string) => void;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  error?: string;
  hint?: string;
  name?: string;
}

/**
 * Single-select dropdown backed by the Reference Data API.
 * Fetches active items for `category` on mount and renders them as
 * a `NativeSelectField` — consistent with the rest of the provider form.
 *
 * Compatible with both direct value/onValueChange props and React Hook
 * Form Controller pattern.
 */
export function ReferenceSelect({
  category,
  value,
  onValueChange,
  label,
  required,
  disabled,
  placeholder,
  error,
  hint,
  name,
}: ReferenceSelectProps) {
  const [items, setItems] = useState<ReferenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    // Skip the network round-trip for display-only (disabled) fields — the user
    // can never interact with the data, so fetching it wastes a request.
    if (disabled) return;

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

  return (
    <NativeSelectField
      label={label}
      name={name}
      required={required}
      disabled={disabled || loading || !!fetchError}
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
      error={error ?? fetchError ?? undefined}
      hint={hint}
    >
      {loading ? (
        <option value="">Loading...</option>
      ) : items.length === 0 ? (
        <option value="" disabled>
          No options available
        </option>
      ) : (
        <>
          <option value="">{placeholder ?? `Select ${label ?? category}...`}</option>
          {items.map((item) => (
            <option key={item.id} value={item.value}>
              {item.label}
            </option>
          ))}
        </>
      )}
    </NativeSelectField>
  );
}
