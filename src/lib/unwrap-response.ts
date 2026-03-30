/**
 * Defensively unwrap a backend response that may or may not be wrapped
 * by the NestJS TransformInterceptor (`{ data: T }`).
 *
 * The generic type on `api.get<T>(...)` makes axios type `res.data` as `T`,
 * but the actual HTTP body is `{ data: T }` (from TransformInterceptor).
 * This helper handles both shapes so callers don't need inline casts.
 *
 * @param raw  `res.data` from an axios call
 * @param key  A property that exists on `T` but NOT on the wrapper object.
 *             Used as a discriminator (e.g. `'category'` for ReferenceItem,
 *             `'fieldKey'` for CustomFieldDefinition).
 */
export function unwrapOne<T>(raw: T | { data: T }, key: string): T {
  if (typeof raw === 'object' && raw !== null && key in raw) return raw as T;
  return (raw as { data: T }).data;
}

/**
 * Unwrap an array response that may be `T[]` or `{ data: T[] }` or
 * `{ data: { data: T[] } }` (double-wrapped edge case).
 */
export function unwrapArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (raw === null || raw === undefined || typeof raw !== 'object') return [];
  const outer = raw as { data?: unknown };
  if (Array.isArray(outer.data)) return outer.data as T[];
  const inner = outer.data as { data?: unknown } | undefined;
  if (inner && Array.isArray(inner.data)) return inner.data as T[];
  return [];
}
