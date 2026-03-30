import { pocFormSchema } from '@/lib/validators/poc-schemas';

describe('pocFormSchema', () => {
  const valid = {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@company.com',
    phone: '+639171234567',
    designation: 'hr_manager',
  };

  it('passes with valid input', () => {
    expect(pocFormSchema.safeParse(valid).success).toBe(true);
  });

  it('fails when firstName is empty', () => {
    expect(pocFormSchema.safeParse({ ...valid, firstName: '' }).success).toBe(false);
  });

  it('fails when lastName is empty', () => {
    expect(pocFormSchema.safeParse({ ...valid, lastName: '' }).success).toBe(false);
  });

  it('fails with invalid email', () => {
    expect(pocFormSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false);
  });

  it('fails when designation is empty', () => {
    expect(pocFormSchema.safeParse({ ...valid, designation: '' }).success).toBe(false);
  });

  it('fails when phone is empty', () => {
    expect(pocFormSchema.safeParse({ ...valid, phone: '' }).success).toBe(false);
  });

  it('passes with valid E.164 phone', () => {
    expect(pocFormSchema.safeParse({ ...valid, phone: '+16175551234' }).success).toBe(true);
  });

  it('fails with non-E.164 phone (no leading +)', () => {
    expect(pocFormSchema.safeParse({ ...valid, phone: '09171234567' }).success).toBe(false);
  });

  it('fails with too-short E.164 phone', () => {
    // +1 is only 2 chars total — min is 9 chars (+1xxxxxxx)
    expect(pocFormSchema.safeParse({ ...valid, phone: '+1234' }).success).toBe(false);
  });

  it('passes with optional fields', () => {
    expect(
      pocFormSchema.safeParse({
        ...valid,
        department: 'HR',
        address: 'Some description',
        isPrimary: true,
        authorizations: ['booking', 'reports'],
      }).success,
    ).toBe(true);
  });

  it('defaults isPrimary to false', () => {
    const result = pocFormSchema.safeParse(valid);
    expect(result.success && result.data.isPrimary).toBe(false);
  });
});
