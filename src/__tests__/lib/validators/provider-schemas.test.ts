import {
  createProviderFormSchema,
  editProviderFormSchema,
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
    providerStatus: 'part_time',
    providerTypeValue: 'eap_counselor',
    linkedUserId: '123e4567-e89b-12d3-a456-426614174000',
  };

  const fullTimeLicense = [
    { licenseNumber: 'LIC-001', licenseType: 'rpy', licenseExpiration: '2027-06-30' },
  ];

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

  describe('conditional license validation for full_time status', () => {
    const fullTimeBase = { ...valid, providerStatus: 'full_time' };

    it('fails when providerStatus is full_time but no license number', () => {
      const result = createProviderFormSchema.safeParse({
        ...fullTimeBase,
        licenses: [{ licenseNumber: '', licenseType: 'rpy', licenseExpiration: '2027-06-30' }],
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path.join('.'));
        expect(paths).toContain('licenses.0.licenseNumber');
      }
    });

    it('fails when providerStatus is full_time but no license type', () => {
      const result = createProviderFormSchema.safeParse({
        ...fullTimeBase,
        licenses: [{ licenseNumber: 'LIC-001', licenseType: '', licenseExpiration: '2027-06-30' }],
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path.join('.'));
        expect(paths).toContain('licenses.0.licenseType');
      }
    });

    it('fails when providerStatus is full_time but no license expiration', () => {
      const result = createProviderFormSchema.safeParse({
        ...fullTimeBase,
        licenses: [{ licenseNumber: 'LIC-001', licenseType: 'rpy', licenseExpiration: '' }],
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path.join('.'));
        expect(paths).toContain('licenses.0.licenseExpiration');
      }
    });

    it('fails when providerStatus is full_time and licenses array is empty', () => {
      const result = createProviderFormSchema.safeParse({ ...fullTimeBase, licenses: [] });
      expect(result.success).toBe(false);
    });

    it('passes when providerStatus is full_time with complete license', () => {
      expect(
        createProviderFormSchema.safeParse({
          ...fullTimeBase,
          licenses: fullTimeLicense,
        }).success,
      ).toBe(true);
    });

    it('passes when providerStatus is part_time with no licenses', () => {
      expect(createProviderFormSchema.safeParse({ ...valid, licenses: [] }).success).toBe(true);
    });

    it('passes when providerStatus is full_time with complete license at index 1 (not index 0)', () => {
      // Mirrors backend .some() logic: any complete entry is sufficient
      expect(
        createProviderFormSchema.safeParse({
          ...fullTimeBase,
          licenses: [
            { licenseNumber: '', licenseType: '', licenseExpiration: '' },
            { licenseNumber: 'LIC-002', licenseType: 'rpy', licenseExpiration: '2027-06-30' },
          ],
        }).success,
      ).toBe(true);
    });

    it('passes when providerStatus is part_time with partial license (license optional)', () => {
      expect(
        createProviderFormSchema.safeParse({
          ...valid,
          licenses: [{ licenseNumber: 'LIC-001' }],
        }).success,
      ).toBe(true);
    });
  });
});

describe('editProviderFormSchema — conditional license validation', () => {
  const validEdit = {
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane.doe@example.com',
    providerStatus: 'part_time',
    providerTypeValue: 'eap_counselor',
  };

  it('fails when providerStatus is full_time and no license entry', () => {
    const result = editProviderFormSchema.safeParse({
      ...validEdit,
      providerStatus: 'full_time',
    });
    expect(result.success).toBe(false);
  });

  it('passes when providerStatus is full_time with complete license', () => {
    expect(
      editProviderFormSchema.safeParse({
        ...validEdit,
        providerStatus: 'full_time',
        licenses: [
          { licenseNumber: 'LIC-001', licenseType: 'rpy', licenseExpiration: '2027-06-30' },
        ],
      }).success,
    ).toBe(true);
  });

  it('passes when providerStatus is part_time with no licenses', () => {
    expect(editProviderFormSchema.safeParse(validEdit).success).toBe(true);
  });

  it('fails when providerStatus is empty (now required)', () => {
    expect(editProviderFormSchema.safeParse({ ...validEdit, providerStatus: '' }).success).toBe(
      false,
    );
  });
});
