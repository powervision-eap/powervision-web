import { unwrapOne, unwrapArray } from '@/lib/unwrap-response';

describe('unwrapOne', () => {
  it('returns the object directly when the discriminator key is present', () => {
    const item = { category: 'dept', value: 'eng', label: 'Engineering' };
    expect(unwrapOne(item, 'category')).toBe(item);
  });

  it('unwraps { data: T } when the discriminator key is NOT on the wrapper', () => {
    const item = { category: 'dept', value: 'eng', label: 'Engineering' };
    const wrapped = { data: item };
    expect(unwrapOne(wrapped, 'category')).toBe(item);
  });

  it('handles TransformInterceptor-wrapped CustomFieldDefinition', () => {
    const fieldDef = { fieldKey: 'department', label: 'Department', fieldType: 'select' };
    const wrapped = { data: fieldDef };
    expect(unwrapOne(wrapped, 'fieldKey')).toBe(fieldDef);
  });

  it('returns unwrapped when raw is already the target (no wrapper)', () => {
    const fieldDef = { fieldKey: 'department', label: 'Department' };
    expect(unwrapOne(fieldDef, 'fieldKey')).toBe(fieldDef);
  });
});

describe('unwrapArray', () => {
  const items = [{ id: '1' }, { id: '2' }];

  it('returns the array directly when raw is already an array', () => {
    expect(unwrapArray(items)).toBe(items);
  });

  it('unwraps { data: T[] } (TransformInterceptor single-wrap)', () => {
    expect(unwrapArray({ data: items })).toBe(items);
  });

  it('unwraps { data: { data: T[] } } (double-wrap edge case)', () => {
    expect(unwrapArray({ data: { data: items } })).toBe(items);
  });

  it('returns empty array for null', () => {
    expect(unwrapArray(null)).toEqual([]);
  });

  it('returns empty array for undefined', () => {
    expect(unwrapArray(undefined)).toEqual([]);
  });

  it('returns empty array for an object with no data property', () => {
    expect(unwrapArray({ message: 'error' })).toEqual([]);
  });

  it('returns empty array for { data: "string" } (non-array data)', () => {
    expect(unwrapArray({ data: 'not-an-array' })).toEqual([]);
  });
});
