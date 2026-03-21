import { riskScreeningSchema } from '@/lib/validators/risk-screening-schemas';

describe('riskScreeningSchema', () => {
  const valid = {
    updatedRiskLevel: 'medium' as const,
    screeningNotes: 'Client presented with moderate anxiety and some ideation.',
  };

  it('passes with valid input', () => {
    expect(riskScreeningSchema.safeParse(valid).success).toBe(true);
  });

  it('fails when updatedRiskLevel is missing', () => {
    expect(riskScreeningSchema.safeParse({ screeningNotes: valid.screeningNotes }).success).toBe(
      false,
    );
  });

  it('fails with invalid risk level', () => {
    expect(riskScreeningSchema.safeParse({ ...valid, updatedRiskLevel: 'extreme' }).success).toBe(
      false,
    );
  });

  it('accepts resolved as a valid risk level', () => {
    expect(riskScreeningSchema.safeParse({ ...valid, updatedRiskLevel: 'resolved' }).success).toBe(
      true,
    );
  });

  it('fails when screeningNotes is too short (< 10 chars)', () => {
    expect(riskScreeningSchema.safeParse({ ...valid, screeningNotes: 'Short' }).success).toBe(
      false,
    );
  });

  it('fails when screeningNotes is empty', () => {
    expect(riskScreeningSchema.safeParse({ ...valid, screeningNotes: '' }).success).toBe(false);
  });

  it('fails when screeningNotes exceeds 5000 chars', () => {
    expect(
      riskScreeningSchema.safeParse({ ...valid, screeningNotes: 'a'.repeat(5001) }).success,
    ).toBe(false);
  });

  it('includes correct error message for short notes', () => {
    const result = riskScreeningSchema.safeParse({ ...valid, screeningNotes: 'too short' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toContain('10 characters');
    }
  });
});
