import { createContractSchema, extendContractSchema } from '@/lib/validators/account-schemas';

describe('createContractSchema', () => {
  const valid = {
    contractNumber: 'CNT-2026-001',
    programType: 'standard',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    contractedHeadcount: 500,
    currency: 'PHP',
    dataDestructionRequired: false,
  };

  it('passes with required fields', () => {
    expect(createContractSchema.safeParse(valid).success).toBe(true);
  });

  it('fails when contractNumber is empty', () => {
    expect(createContractSchema.safeParse({ ...valid, contractNumber: '' }).success).toBe(false);
  });

  it('fails when startDate is empty', () => {
    expect(createContractSchema.safeParse({ ...valid, startDate: '' }).success).toBe(false);
  });

  it('fails when endDate is empty', () => {
    expect(createContractSchema.safeParse({ ...valid, endDate: '' }).success).toBe(false);
  });

  it('fails when contractedHeadcount is negative', () => {
    expect(createContractSchema.safeParse({ ...valid, contractedHeadcount: -1 }).success).toBe(
      false,
    );
  });

  it('fails when dataDestructionRequired=true but retentionPeriodMonths is missing', () => {
    expect(
      createContractSchema.safeParse({
        ...valid,
        dataDestructionRequired: true,
        retentionPeriodMonths: undefined,
      }).success,
    ).toBe(false);
  });

  it('passes when dataDestructionRequired=true and retentionPeriodMonths is set', () => {
    expect(
      createContractSchema.safeParse({
        ...valid,
        dataDestructionRequired: true,
        retentionPeriodMonths: 24,
      }).success,
    ).toBe(true);
  });

  it('passes with valid service type allocations', () => {
    expect(
      createContractSchema.safeParse({
        ...valid,
        serviceTypeAllocations: [
          {
            serviceCodeId: '123e4567-e89b-12d3-a456-426614174000',
            billingType: 'plan',
            sessionLimit: 6,
          },
        ],
      }).success,
    ).toBe(true);
  });

  it('defaults dependentsIncluded to false', () => {
    const result = createContractSchema.safeParse(valid);
    expect(result.success && result.data.dependentsIncluded).toBe(false);
  });

  it('defaults isExtension to false', () => {
    const result = createContractSchema.safeParse(valid);
    expect(result.success && result.data.isExtension).toBe(false);
  });
});

describe('extendContractSchema', () => {
  const valid = { startDate: '2027-01-01', endDate: '2027-12-31' };

  it('passes with valid dates', () => {
    expect(extendContractSchema.safeParse(valid).success).toBe(true);
  });

  it('fails when startDate is empty', () => {
    expect(extendContractSchema.safeParse({ ...valid, startDate: '' }).success).toBe(false);
  });

  it('fails when endDate is empty', () => {
    expect(extendContractSchema.safeParse({ ...valid, endDate: '' }).success).toBe(false);
  });
});
