/**
 * Derive a machine-readable reference-data `value` key from a human label.
 *
 * "Engineering"   → "engineering"
 * "Full Time"     → "full_time"
 * "North & South" → "north__south"
 * "###"           → "" (caller must guard)
 */
export function toAutoValue(label: string): string {
  return label
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^\w_]/g, '');
}
