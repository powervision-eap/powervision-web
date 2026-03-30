import { referenceItemSchema } from '@/lib/validators/reference-data-schemas';

describe('referenceItemSchema', () => {
  const valid = { categoryName: 'Service Type', label: 'Individual Counseling', isActive: true };

  it('passes with valid input', () => {
    expect(referenceItemSchema.safeParse(valid).success).toBe(true);
  });

  it('fails when categoryName is empty', () => {
    expect(referenceItemSchema.safeParse({ ...valid, categoryName: '' }).success).toBe(false);
  });

  it('fails when label is empty', () => {
    expect(referenceItemSchema.safeParse({ ...valid, label: '' }).success).toBe(false);
  });

  it('fails when categoryName exceeds 100 chars', () => {
    expect(referenceItemSchema.safeParse({ ...valid, categoryName: 'a'.repeat(101) }).success).toBe(
      false,
    );
  });

  it('fails when label exceeds 255 chars', () => {
    expect(referenceItemSchema.safeParse({ ...valid, label: 'a'.repeat(256) }).success).toBe(false);
  });

  it('defaults isActive to true when omitted', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { isActive: _, ...withoutIsActive } = valid;
    const result = referenceItemSchema.safeParse(withoutIsActive);
    expect(result.success && result.data.isActive).toBe(true);
  });

  it('accepts isActive: false', () => {
    expect(referenceItemSchema.safeParse({ ...valid, isActive: false }).success).toBe(true);
  });
});
