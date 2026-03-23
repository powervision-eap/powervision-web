import {
  createProviderFormSchema,
  licenseEntrySchema,
  educationEntrySchema,
  certificationEntrySchema,
} from '@/lib/validators/provider-schemas';

describe('licenseEntrySchema', () => {
  it('passes with all optional fields empty', () => {
    expect(licenseEntrySchema.safeParse({}).success).toBe(true);
  });

  it('passes with populated fields', () => {
    expect(
      licenseEntrySchema.safeParse({
        licenseNumber: 'LIC-001',
        licenseType: 'psychologist',
        licenseExpiration: '2027-01-01',
      }).success,
    ).toBe(true);
  });
});

describe('educationEntrySchema', () => {
  it('passes with all optional fields', () => {
    expect(
      educationEntrySchema.safeParse({
        degree: 'MS Psychology',
        institution: 'UP',
        fieldOfStudy: 'Clinical Psychology',
        yearGraduated: '2018',
      }).success,
    ).toBe(true);
  });
});

describe('certificationEntrySchema', () => {
  it('passes with all optional fields', () => {
    expect(
      certificationEntrySchema.safeParse({
        certificationName: 'Licensed Psychologist',
        issuingOrganization: 'PRC',
        certificationNumber: 'PRC-001',
        issueDate: '2020-01-01',
        expiryDate: '2025-01-01',
      }).success,
    ).toBe(true);
  });
});

describe('createProviderFormSchema', () => {
  const valid = {
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane.doe@example.com',
    userMode: 'link' as const,
    providerStatus: 'active',
    providerTypeValue: 'internal',
    linkedUserId: '123e4567-e89b-12d3-a456-426614174000',
  };

  it('passes with required fields', () => {
    expect(createProviderFormSchema.safeParse(valid).success).toBe(true);
  });

  it('fails when firstName is empty', () => {
    expect(createProviderFormSchema.safeParse({ ...valid, firstName: '' }).success).toBe(false);
  });

  it('fails when lastName is empty', () => {
    expect(createProviderFormSchema.safeParse({ ...valid, lastName: '' }).success).toBe(false);
  });

  it('fails with invalid email', () => {
    expect(createProviderFormSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(
      false,
    );
  });

  it('fails when providerTypeValue is empty', () => {
    expect(createProviderFormSchema.safeParse({ ...valid, providerTypeValue: '' }).success).toBe(
      false,
    );
  });

  it('passes with dynamic arrays', () => {
    expect(
      createProviderFormSchema.safeParse({
        ...valid,
        licenses: [
          { licenseNumber: 'LIC-001', licenseType: 'psy', licenseExpiration: '2027-01-01' },
        ],
        educations: [
          {
            degree: 'MS Psych',
            institution: 'UP',
            fieldOfStudy: 'Clinical',
            yearGraduated: '2018',
          },
        ],
      }).success,
    ).toBe(true);
  });

  it('fails with linkedUserId as empty string when userMode is link', () => {
    expect(createProviderFormSchema.safeParse({ ...valid, linkedUserId: '' }).success).toBe(false);
  });

  it('passes with linkedUserId as empty string when userMode is create', () => {
    expect(
      createProviderFormSchema.safeParse({ ...valid, linkedUserId: '', userMode: 'create' })
        .success,
    ).toBe(true);
  });

  it('fails with invalid linkedUserId (not UUID)', () => {
    expect(
      createProviderFormSchema.safeParse({ ...valid, linkedUserId: 'not-a-uuid' }).success,
    ).toBe(false);
  });

  it('passes with valid UUID linkedUserId', () => {
    expect(
      createProviderFormSchema.safeParse({
        ...valid,
        linkedUserId: '123e4567-e89b-12d3-a456-426614174000',
      }).success,
    ).toBe(true);
  });

  it('defaults userMode to link', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { userMode: _, ...withoutMode } = valid;
    const result = createProviderFormSchema.safeParse(withoutMode);
    expect(result.success && result.data.userMode).toBe('link');
  });
});
