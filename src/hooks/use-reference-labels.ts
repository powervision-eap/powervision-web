'use client';

import { useQuery } from '@tanstack/react-query';
import { referenceDataService } from '@/lib/services/reference-data';

/**
 * Converts a snake_case reference data value key to Title Case as a
 * display fallback when the API label is not yet loaded.
 *
 * Examples:
 *   'anxiety'            → 'Anxiety'
 *   'grief_counseling'   → 'Grief Counseling'
 *   'full_time'          → 'Full Time'
 */
export function formatRefValue(value: string): string {
  return value
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Fetches active reference items for a category and returns a `resolve`
 * function that maps value keys to their human-readable labels.
 *
 * Falls back to `formatRefValue` (snake_case → Title Case) while loading
 * or if the API call fails — so the UI never shows a blank.
 *
 * Shares the same React Query cache key as `ReferenceSelect`, so if a
 * `ReferenceSelect` for the same category has already rendered on the page
 * there is zero additional network round-trip.
 *
 * @example
 * const { resolve } = useReferenceLabels('specialization')
 * resolve('grief_counseling')  // → 'Grief Counseling' (from API or fallback)
 */
export function useReferenceLabels(category: string) {
  const { data } = useQuery({
    queryKey: ['reference-data', category],
    queryFn: () => referenceDataService.getByCategory(category),
    staleTime: 10 * 60 * 1000, // 10 min — reference data changes rarely
  });

  const labelMap = new Map<string, string>(
    (data?.data.data ?? []).map((item) => [item.value, item.label]),
  );

  /** Resolve a single value key to its display label. */
  const resolve = (value: string): string => labelMap.get(value) ?? formatRefValue(value);

  /** Resolve an array of value keys, returning a display array. */
  const resolveAll = (values: string[]): string[] => values.map(resolve);

  /** Raw reference items for the category (e.g. to build a filter <Select>). */
  const items = data?.data.data ?? [];

  return { resolve, resolveAll, isReady: labelMap.size > 0, items };
}
