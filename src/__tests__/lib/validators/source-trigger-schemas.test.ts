import { sourceTriggerSchema } from '@/lib/validators/source-trigger-schemas';

describe('sourceTriggerSchema', () => {
  const valid = { name: 'Work Stress', code: 'WORK_STRESS', type: 'work' as const, isActive: true };

  it('passes with valid minimal input', () => {
    expect(sourceTriggerSchema.safeParse(valid).success).toBe(true);
  });

  it('fails when type is missing for top-level trigger (no parent)', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { type: _type, ...noType } = valid;
    expect(sourceTriggerSchema.safeParse(noType).success).toBe(false);
  });

  it('passes without type when parentTriggerId is set (sub-trigger)', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { type: _type, ...noType } = valid;
    expect(
      sourceTriggerSchema.safeParse({
        ...noType,
        parentTriggerId: '123e4567-e89b-12d3-a456-426614174000',
      }).success,
    ).toBe(true);
  });

  it('fails when name is empty', () => {
    expect(sourceTriggerSchema.safeParse({ ...valid, name: '' }).success).toBe(false);
  });

  it('fails when code is empty', () => {
    expect(sourceTriggerSchema.safeParse({ ...valid, code: '' }).success).toBe(false);
  });

  it('fails when name exceeds 100 chars', () => {
    expect(sourceTriggerSchema.safeParse({ ...valid, name: 'a'.repeat(101) }).success).toBe(false);
  });

  it('fails when code exceeds 20 chars', () => {
    expect(sourceTriggerSchema.safeParse({ ...valid, code: 'a'.repeat(21) }).success).toBe(false);
  });

  it('passes with valid type enum value', () => {
    expect(sourceTriggerSchema.safeParse({ ...valid, type: 'work' }).success).toBe(true);
  });

  it('fails with empty string type for top-level trigger', () => {
    expect(sourceTriggerSchema.safeParse({ ...valid, type: '' }).success).toBe(false);
  });

  it('passes with valid parentTriggerId UUID', () => {
    expect(
      sourceTriggerSchema.safeParse({
        ...valid,
        parentTriggerId: '123e4567-e89b-12d3-a456-426614174000',
      }).success,
    ).toBe(true);
  });

  it('fails with invalid parentTriggerId (not UUID)', () => {
    expect(sourceTriggerSchema.safeParse({ ...valid, parentTriggerId: 'not-a-uuid' }).success).toBe(
      false,
    );
  });

  it('passes with empty parentTriggerId (optional)', () => {
    expect(sourceTriggerSchema.safeParse({ ...valid, parentTriggerId: '' }).success).toBe(true);
  });

  it('defaults sequence to 0', () => {
    const result = sourceTriggerSchema.safeParse(valid);
    expect(result.success && result.data.sequence).toBe(0);
  });

  it('defaults isActive to true', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { isActive: _, ...withoutIsActive } = valid;
    const result = sourceTriggerSchema.safeParse(withoutIsActive);
    expect(result.success && result.data.isActive).toBe(true);
  });
});
