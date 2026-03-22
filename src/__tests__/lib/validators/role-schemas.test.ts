import { createRoleSchema, editRoleSchema } from '@/lib/validators/role-schemas';

// ── createRoleSchema ───────────────────────────────────────────────────────────

describe('createRoleSchema', () => {
  const valid = {
    name: 'Custom_Role',
    displayName: 'Custom Role',
    description: 'A custom role for testing',
    adminAccess: false,
    cmsAccess: true,
    mobileAccess: false,
  };

  it('passes with valid full input', () => {
    expect(createRoleSchema.safeParse(valid).success).toBe(true);
  });

  // ── name (roleKey) ───────────────────────────────────────────────────────────

  it('fails when name is empty', () => {
    expect(createRoleSchema.safeParse({ ...valid, name: '' }).success).toBe(false);
  });

  it('fails when name contains spaces', () => {
    expect(createRoleSchema.safeParse({ ...valid, name: 'Invalid Role' }).success).toBe(false);
  });

  it('fails when name contains special characters', () => {
    expect(createRoleSchema.safeParse({ ...valid, name: 'Role!' }).success).toBe(false);
  });

  it('fails when name contains hyphens', () => {
    expect(createRoleSchema.safeParse({ ...valid, name: 'My-Role' }).success).toBe(false);
  });

  it('passes when name contains only letters', () => {
    expect(createRoleSchema.safeParse({ ...valid, name: 'CustomRole' }).success).toBe(true);
  });

  it('passes when name contains letters, numbers, and underscores', () => {
    expect(createRoleSchema.safeParse({ ...valid, name: 'Role_123_ABC' }).success).toBe(true);
  });

  it('fails when name contains a dot', () => {
    expect(createRoleSchema.safeParse({ ...valid, name: 'Role.Name' }).success).toBe(false);
  });

  // ── displayName ──────────────────────────────────────────────────────────────

  it('fails when displayName is empty', () => {
    expect(createRoleSchema.safeParse({ ...valid, displayName: '' }).success).toBe(false);
  });

  it('passes when displayName has one character', () => {
    expect(createRoleSchema.safeParse({ ...valid, displayName: 'A' }).success).toBe(true);
  });

  // ── description (optional) ───────────────────────────────────────────────────

  it('passes without description (optional field)', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { description: _, ...noDesc } = valid;
    expect(createRoleSchema.safeParse(noDesc).success).toBe(true);
  });

  it('passes with empty string description', () => {
    expect(createRoleSchema.safeParse({ ...valid, description: '' }).success).toBe(true);
  });

  it('passes with a description value', () => {
    expect(
      createRoleSchema.safeParse({ ...valid, description: 'Handles intake operations' }).success,
    ).toBe(true);
  });

  // ── boolean platform access defaults ─────────────────────────────────────────

  it('defaults adminAccess to false when omitted', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { adminAccess: _, ...noAdmin } = valid;
    const result = createRoleSchema.safeParse(noAdmin);
    expect(result.success && result.data.adminAccess).toBe(false);
  });

  it('defaults cmsAccess to true when omitted', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { cmsAccess: _, ...noCms } = valid;
    const result = createRoleSchema.safeParse(noCms);
    expect(result.success && result.data.cmsAccess).toBe(true);
  });

  it('defaults mobileAccess to false when omitted', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { mobileAccess: _, ...noMobile } = valid;
    const result = createRoleSchema.safeParse(noMobile);
    expect(result.success && result.data.mobileAccess).toBe(false);
  });

  it('respects explicit false for cmsAccess', () => {
    const result = createRoleSchema.safeParse({ ...valid, cmsAccess: false });
    expect(result.success && result.data.cmsAccess).toBe(false);
  });

  it('respects explicit true for adminAccess', () => {
    const result = createRoleSchema.safeParse({ ...valid, adminAccess: true });
    expect(result.success && result.data.adminAccess).toBe(true);
  });

  it('respects explicit true for mobileAccess', () => {
    const result = createRoleSchema.safeParse({ ...valid, mobileAccess: true });
    expect(result.success && result.data.mobileAccess).toBe(true);
  });

  // ── error messages ────────────────────────────────────────────────────────────

  it('returns "Role key is required" error when name is empty', () => {
    const result = createRoleSchema.safeParse({ ...valid, name: '' });
    if (result.success) throw new Error('Expected failure');
    expect(result.error.flatten().fieldErrors.name).toContain('Role key is required');
  });

  it('returns regex error message when name has invalid characters', () => {
    const result = createRoleSchema.safeParse({ ...valid, name: 'Bad Name!' });
    if (result.success) throw new Error('Expected failure');
    expect(result.error.flatten().fieldErrors.name).toContain(
      'Only letters, numbers, and underscores are allowed',
    );
  });

  it('returns "Display name is required" error when displayName is empty', () => {
    const result = createRoleSchema.safeParse({ ...valid, displayName: '' });
    if (result.success) throw new Error('Expected failure');
    expect(result.error.flatten().fieldErrors.displayName).toContain('Display name is required');
  });
});

// ── editRoleSchema ─────────────────────────────────────────────────────────────

describe('editRoleSchema', () => {
  const valid = {
    displayName: 'Custom Role',
    description: 'A custom role for testing',
    adminAccess: false,
    cmsAccess: true,
    mobileAccess: false,
  };

  it('passes with valid full input', () => {
    expect(editRoleSchema.safeParse(valid).success).toBe(true);
  });

  it('fails when displayName is empty', () => {
    expect(editRoleSchema.safeParse({ ...valid, displayName: '' }).success).toBe(false);
  });

  it('passes when displayName has one character', () => {
    expect(editRoleSchema.safeParse({ ...valid, displayName: 'X' }).success).toBe(true);
  });

  it('passes without description (optional field)', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { description: _, ...noDesc } = valid;
    expect(editRoleSchema.safeParse(noDesc).success).toBe(true);
  });

  it('passes with empty string description', () => {
    expect(editRoleSchema.safeParse({ ...valid, description: '' }).success).toBe(true);
  });

  it('defaults adminAccess to false when omitted', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { adminAccess: _, ...noAdmin } = valid;
    const result = editRoleSchema.safeParse(noAdmin);
    expect(result.success && result.data.adminAccess).toBe(false);
  });

  it('defaults cmsAccess to true when omitted', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { cmsAccess: _, ...noCms } = valid;
    const result = editRoleSchema.safeParse(noCms);
    expect(result.success && result.data.cmsAccess).toBe(true);
  });

  it('defaults mobileAccess to false when omitted', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { mobileAccess: _, ...noMobile } = valid;
    const result = editRoleSchema.safeParse(noMobile);
    expect(result.success && result.data.mobileAccess).toBe(false);
  });

  it('returns "Display name is required" error when displayName is empty', () => {
    const result = editRoleSchema.safeParse({ ...valid, displayName: '' });
    if (result.success) throw new Error('Expected failure');
    expect(result.error.flatten().fieldErrors.displayName).toContain('Display name is required');
  });

  it('does not have a name field (edit schema excludes roleKey)', () => {
    // editRoleSchema has no `name` field — passing one should be stripped or ignored
    const withName = { ...valid, name: 'Custom_Role' };
    const result = editRoleSchema.safeParse(withName);
    expect(result.success).toBe(true);
    // name should not appear in parsed data
    expect('name' in (result.success ? result.data : {})).toBe(false);
  });
});
