/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  loginSchema,
  otpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  accountSchema,
  contractSchema,
  pocSchema,
  employeeSchema,
  bulkUploadSchema,
  caseSchema,
  caseNoteSchema,
  sessionSchema,
  sessionLogSchema,
  providerSchema,
  criticalCaseSchema,
  riskAssessmentSchema,
  serviceOrderSchema,
  inviteUserSchema,
  profileSchema,
  callLogSchema,
  quickRegisterSchema,
  emailField,
  workingHoursSchema,
  serviceAssignmentSchema,
  emailTemplateCreateSchema,
  emailTemplateEditSchema,
  counselorSchema,
  outlookAuthSchema,
} from '@/lib/validators';

describe('validators', () => {
  // ─── loginSchema ────────────────────────────────────────
  describe('loginSchema', () => {
    const valid = { email: 'user@example.com', password: 'Password1!' };

    it('passes with valid input', () => {
      expect(loginSchema.safeParse(valid).success).toBe(true);
    });

    it('fails with invalid email', () => {
      expect(loginSchema.safeParse({ ...valid, email: 'notanemail' }).success).toBe(false);
    });

    it('fails with empty email', () => {
      expect(loginSchema.safeParse({ ...valid, email: '' }).success).toBe(false);
    });

    it('fails with password shorter than 8 chars', () => {
      expect(loginSchema.safeParse({ ...valid, password: 'Short1!' }).success).toBe(false);
    });

    it('fails with empty password', () => {
      expect(loginSchema.safeParse({ ...valid, password: '' }).success).toBe(false);
    });
  });

  // ─── otpSchema ──────────────────────────────────────────
  describe('otpSchema', () => {
    it('passes with exactly 6 character code', () => {
      expect(otpSchema.safeParse({ code: '123456' }).success).toBe(true);
    });

    it('fails with fewer than 6 characters', () => {
      expect(otpSchema.safeParse({ code: '12345' }).success).toBe(false);
    });

    it('fails with more than 6 characters', () => {
      expect(otpSchema.safeParse({ code: '1234567' }).success).toBe(false);
    });

    it('fails with empty code', () => {
      expect(otpSchema.safeParse({ code: '' }).success).toBe(false);
    });
  });

  // ─── forgotPasswordSchema ───────────────────────────────
  describe('forgotPasswordSchema', () => {
    it('passes with valid email', () => {
      expect(forgotPasswordSchema.safeParse({ email: 'user@example.com' }).success).toBe(true);
    });

    it('fails with invalid email', () => {
      expect(forgotPasswordSchema.safeParse({ email: 'bad' }).success).toBe(false);
    });
  });

  // ─── resetPasswordSchema ───────────────────────────────
  describe('resetPasswordSchema', () => {
    const valid = { password: 'Password123!', confirmPassword: 'Password123!' };

    it('passes with valid matching passwords', () => {
      expect(resetPasswordSchema.safeParse(valid).success).toBe(true);
    });

    it('fails without uppercase letter', () => {
      const input = { password: 'password123!', confirmPassword: 'password123!' };
      expect(resetPasswordSchema.safeParse(input).success).toBe(false);
    });

    it('fails without lowercase letter', () => {
      const input = { password: 'PASSWORD123!', confirmPassword: 'PASSWORD123!' };
      expect(resetPasswordSchema.safeParse(input).success).toBe(false);
    });

    it('fails without number', () => {
      const input = { password: 'Passwordsss!', confirmPassword: 'Passwordsss!' };
      expect(resetPasswordSchema.safeParse(input).success).toBe(false);
    });

    it('fails without special character', () => {
      const input = { password: 'Password1234', confirmPassword: 'Password1234' };
      expect(resetPasswordSchema.safeParse(input).success).toBe(false);
    });

    it('fails when passwords do not match', () => {
      const input = { password: 'Password123!', confirmPassword: 'Different12!' };
      expect(resetPasswordSchema.safeParse(input).success).toBe(false);
    });

    it('fails with too short password', () => {
      const input = { password: 'Pa1!', confirmPassword: 'Pa1!' };
      expect(resetPasswordSchema.safeParse(input).success).toBe(false);
    });
  });

  // ─── changePasswordSchema ──────────────────────────────
  describe('changePasswordSchema', () => {
    const valid = {
      currentPassword: 'OldPassword1!',
      newPassword: 'NewPassword1!',
      confirmPassword: 'NewPassword1!',
    };

    it('passes with valid input', () => {
      expect(changePasswordSchema.safeParse(valid).success).toBe(true);
    });

    it('fails without currentPassword', () => {
      const { currentPassword, ...rest } = valid;
      expect(changePasswordSchema.safeParse(rest).success).toBe(false);
    });

    it('fails when passwords do not match', () => {
      expect(
        changePasswordSchema.safeParse({ ...valid, confirmPassword: 'Mismatch1!' }).success,
      ).toBe(false);
    });

    it('fails without uppercase in new password', () => {
      expect(
        changePasswordSchema.safeParse({
          ...valid,
          newPassword: 'newpassword1!',
          confirmPassword: 'newpassword1!',
        }).success,
      ).toBe(false);
    });
  });

  // ─── accountSchema ────────────────────────────────────
  describe('accountSchema', () => {
    const valid = {
      name: 'Acme Corp',
      industry: 'technology', // lowercase enum value
      companyCode: 'ACME-001',
      accountType: 'private_company',
      inceptionDate: '2025-01-01',
      address: '123 Shaw Blvd', // required — backend DTO enforces
      tin: '123-456-789-000', // required — backend DTO enforces
      vatStatus: 'vat_registered', // required — backend DTO enforces
    };

    it('passes with valid input', () => {
      expect(accountSchema.safeParse(valid).success).toBe(true);
    });

    it('fails with name shorter than 2 chars', () => {
      expect(accountSchema.safeParse({ ...valid, name: 'A' }).success).toBe(false);
    });

    it('passes without industry (now optional)', () => {
      const { industry, ...rest } = valid;
      expect(accountSchema.safeParse(rest).success).toBe(true);
    });

    it('accepts any non-empty industry string (dynamic reference data)', () => {
      expect(accountSchema.safeParse({ ...valid, industry: 'bpo' }).success).toBe(true);
      expect(accountSchema.safeParse({ ...valid, industry: 'real_estate' }).success).toBe(true);
    });

    it('passes with empty string for industry (treated as undefined by preprocess)', () => {
      expect(accountSchema.safeParse({ ...valid, industry: '' }).success).toBe(true);
    });

    it('fails without companyCode (required in schema)', () => {
      const { companyCode, ...rest } = valid;
      expect(accountSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without address', () => {
      const { address, ...rest } = valid;
      expect(accountSchema.safeParse(rest).success).toBe(false);
    });

    it('passes without tin (optional in schema)', () => {
      const { tin, ...rest } = valid;
      expect(accountSchema.safeParse(rest).success).toBe(true);
    });

    it('passes without vatStatus (optional in schema)', () => {
      const { vatStatus, ...rest } = valid;
      expect(accountSchema.safeParse(rest).success).toBe(true);
    });
  });

  // ─── contractSchema ───────────────────────────────────
  describe('contractSchema', () => {
    const valid = {
      contractType: 'annual',
      startDate: '2025-01-01',
      endDate: '2026-01-01',
      rate: 50000,
      contractNumber: 'CNT-2026-001',
      sessionLimit: 100,
      contractedHeadcount: 500,
    };

    it('passes with valid input', () => {
      expect(contractSchema.safeParse(valid).success).toBe(true);
    });

    it('fails without contractType', () => {
      const { contractType, ...rest } = valid;
      expect(contractSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without startDate', () => {
      const { startDate, ...rest } = valid;
      expect(contractSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without endDate', () => {
      const { endDate, ...rest } = valid;
      expect(contractSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with negative rate', () => {
      expect(contractSchema.safeParse({ ...valid, rate: -1 }).success).toBe(false);
    });

    it('passes with rate of 0', () => {
      expect(contractSchema.safeParse({ ...valid, rate: 0 }).success).toBe(true);
    });

    it('fails without contractNumber', () => {
      const { contractNumber, ...rest } = valid;
      expect(contractSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with negative sessionLimit', () => {
      expect(contractSchema.safeParse({ ...valid, sessionLimit: -1 }).success).toBe(false);
    });
  });

  // ─── pocSchema ─────────────────────────────────────────
  describe('pocSchema', () => {
    // code removed — backend auto-generates it
    const valid = {
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane@example.com',
      phone: '1234567890',
      designation: 'HR Director',
    };

    it('passes with valid input', () => {
      expect(pocSchema.safeParse(valid).success).toBe(true);
    });

    it('fails with firstName shorter than 2 chars', () => {
      expect(pocSchema.safeParse({ ...valid, firstName: 'J' }).success).toBe(false);
    });

    it('fails with lastName shorter than 2 chars', () => {
      expect(pocSchema.safeParse({ ...valid, lastName: 'D' }).success).toBe(false);
    });

    it('fails with invalid email', () => {
      expect(pocSchema.safeParse({ ...valid, email: 'bad' }).success).toBe(false);
    });

    it('fails with phone shorter than 10 chars when provided', () => {
      expect(pocSchema.safeParse({ ...valid, phone: '12345' }).success).toBe(false);
    });

    it('fails without phone (required)', () => {
      const { phone, ...rest } = valid;
      expect(pocSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without designation (required)', () => {
      expect(pocSchema.safeParse({ ...valid, designation: '' }).success).toBe(false);
    });

    it('passes without code (backend auto-generates it)', () => {
      expect(pocSchema.safeParse(valid).success).toBe(true);
    });
  });

  // ─── employeeSchema ───────────────────────────────────
  describe('employeeSchema', () => {
    const valid = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      employeeId: 'EMP001',
      accountId: 'ACC001',
      hireDate: '2024-01-15',
    };

    it('passes with valid input', () => {
      expect(employeeSchema.safeParse(valid).success).toBe(true);
    });

    it('passes with optional org fields', () => {
      expect(
        employeeSchema.safeParse({
          ...valid,
          division: 'Operations',
          businessUnit: 'Retail',
          entity: 'HQ',
        }).success,
      ).toBe(true);
    });

    it('fails without firstName', () => {
      const { firstName, ...rest } = valid;
      expect(employeeSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without lastName', () => {
      const { lastName, ...rest } = valid;
      expect(employeeSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with invalid email', () => {
      expect(employeeSchema.safeParse({ ...valid, email: 'bad' }).success).toBe(false);
    });

    it('fails without employeeId', () => {
      const { employeeId, ...rest } = valid;
      expect(employeeSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without accountId', () => {
      const { accountId, ...rest } = valid;
      expect(employeeSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without hireDate', () => {
      const { hireDate, ...rest } = valid;
      expect(employeeSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with empty hireDate', () => {
      expect(employeeSchema.safeParse({ ...valid, hireDate: '' }).success).toBe(false);
    });
  });

  // ─── bulkUploadSchema ─────────────────────────────────
  describe('bulkUploadSchema', () => {
    it('fails without accountId', () => {
      expect(bulkUploadSchema.safeParse({ file: 'something' }).success).toBe(false);
    });

    it('fails without file', () => {
      expect(bulkUploadSchema.safeParse({ accountId: 'ACC001' }).success).toBe(false);
    });

    it('passes with valid File and accountId', () => {
      const file = new File(['content'], 'data.csv', { type: 'text/csv' });
      expect(bulkUploadSchema.safeParse({ file, accountId: 'ACC001' }).success).toBe(true);
    });

    it('fails with empty File (size=0)', () => {
      const file = new File([], 'empty.csv', { type: 'text/csv' });
      expect(bulkUploadSchema.safeParse({ file, accountId: 'ACC001' }).success).toBe(false);
    });

    it('fails with empty accountId', () => {
      const file = new File(['content'], 'data.csv', { type: 'text/csv' });
      expect(bulkUploadSchema.safeParse({ file, accountId: '' }).success).toBe(false);
    });
  });

  // ─── caseSchema ────────────────────────────────────────
  describe('caseSchema', () => {
    const valid = {
      employeeId: 'EMP001',
      accountId: 'ACC001',
      type: 'individual',
      priority: 'normal',
      presentingIssue: 'This is a presenting issue that is long enough.',
      sessionsAuthorized: 6,
    };

    it('passes with valid input', () => {
      expect(caseSchema.safeParse(valid).success).toBe(true);
    });

    it('fails without employeeId', () => {
      const { employeeId, ...rest } = valid;
      expect(caseSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without accountId', () => {
      const { accountId, ...rest } = valid;
      expect(caseSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with empty accountId', () => {
      expect(caseSchema.safeParse({ ...valid, accountId: '' }).success).toBe(false);
    });

    it('fails with invalid type enum', () => {
      expect(caseSchema.safeParse({ ...valid, type: 'invalid' }).success).toBe(false);
    });

    it('fails with invalid priority enum', () => {
      expect(caseSchema.safeParse({ ...valid, priority: 'invalid' }).success).toBe(false);
    });

    it('accepts all valid priority values', () => {
      for (const priority of ['low', 'normal', 'high', 'urgent']) {
        expect(caseSchema.safeParse({ ...valid, priority }).success).toBe(true);
      }
    });

    it('rejects legacy priority values medium and critical', () => {
      expect(caseSchema.safeParse({ ...valid, priority: 'medium' }).success).toBe(false);
      expect(caseSchema.safeParse({ ...valid, priority: 'critical' }).success).toBe(false);
    });

    it('fails with presentingIssue shorter than 10 chars', () => {
      expect(caseSchema.safeParse({ ...valid, presentingIssue: 'Short' }).success).toBe(false);
    });

    it('fails with sessionsAuthorized less than 1', () => {
      expect(caseSchema.safeParse({ ...valid, sessionsAuthorized: 0 }).success).toBe(false);
    });

    it('fails with sessionsAuthorized more than 20', () => {
      expect(caseSchema.safeParse({ ...valid, sessionsAuthorized: 21 }).success).toBe(false);
    });
  });

  // ─── caseNoteSchema ───────────────────────────────────
  describe('caseNoteSchema', () => {
    it('passes with content >= 10 chars', () => {
      expect(
        caseNoteSchema.safeParse({ content: 'This is valid case note content.' }).success,
      ).toBe(true);
    });

    it('fails with content shorter than 10 chars', () => {
      expect(caseNoteSchema.safeParse({ content: 'Short' }).success).toBe(false);
    });
  });

  // ─── sessionSchema ────────────────────────────────────
  describe('sessionSchema', () => {
    const valid = {
      caseId: 'CASE001',
      providerId: 'PROV001',
      type: 'in_person',
      scheduledAt: '2025-06-01T10:00:00Z',
      duration: 60,
    };

    it('passes with valid input', () => {
      expect(sessionSchema.safeParse(valid).success).toBe(true);
    });

    it('fails without caseId', () => {
      const { caseId, ...rest } = valid;
      expect(sessionSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without providerId', () => {
      const { providerId, ...rest } = valid;
      expect(sessionSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with invalid type enum', () => {
      expect(sessionSchema.safeParse({ ...valid, type: 'invalid' }).success).toBe(false);
    });

    it('fails without scheduledAt', () => {
      const { scheduledAt, ...rest } = valid;
      expect(sessionSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with duration less than 15', () => {
      expect(sessionSchema.safeParse({ ...valid, duration: 14 }).success).toBe(false);
    });

    it('fails with duration more than 120', () => {
      expect(sessionSchema.safeParse({ ...valid, duration: 121 }).success).toBe(false);
    });

    it('passes with duration exactly 15', () => {
      expect(sessionSchema.safeParse({ ...valid, duration: 15 }).success).toBe(true);
    });

    it('passes with duration exactly 120', () => {
      expect(sessionSchema.safeParse({ ...valid, duration: 120 }).success).toBe(true);
    });
  });

  // ─── sessionLogSchema ─────────────────────────────────
  describe('sessionLogSchema', () => {
    const valid = { status: 'completed', duration: 60 };

    it('passes with valid input', () => {
      expect(sessionLogSchema.safeParse(valid).success).toBe(true);
    });

    it('fails with invalid status enum', () => {
      expect(sessionLogSchema.safeParse({ ...valid, status: 'invalid' }).success).toBe(false);
    });

    it('fails with duration less than 1', () => {
      expect(sessionLogSchema.safeParse({ ...valid, duration: 0 }).success).toBe(false);
    });
  });

  // ─── providerSchema ───────────────────────────────────
  describe('providerSchema', () => {
    const valid = {
      name: 'Dr. Smith',
      credentials: 'PhD, LCSW',
      specialty: ['anxiety', 'depression'],
      hourlyRate: 150,
      maxCaseLoad: 30,
    };

    it('passes with valid input', () => {
      expect(providerSchema.safeParse(valid).success).toBe(true);
    });

    it('fails with name shorter than 2 chars', () => {
      expect(providerSchema.safeParse({ ...valid, name: 'D' }).success).toBe(false);
    });

    it('fails without credentials', () => {
      const { credentials, ...rest } = valid;
      expect(providerSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with empty specialty array', () => {
      expect(providerSchema.safeParse({ ...valid, specialty: [] }).success).toBe(false);
    });

    it('fails with negative hourlyRate', () => {
      expect(providerSchema.safeParse({ ...valid, hourlyRate: -1 }).success).toBe(false);
    });

    it('passes with hourlyRate of 0', () => {
      expect(providerSchema.safeParse({ ...valid, hourlyRate: 0 }).success).toBe(true);
    });

    it('fails with maxCaseLoad less than 1', () => {
      expect(providerSchema.safeParse({ ...valid, maxCaseLoad: 0 }).success).toBe(false);
    });

    it('fails with maxCaseLoad more than 100', () => {
      expect(providerSchema.safeParse({ ...valid, maxCaseLoad: 101 }).success).toBe(false);
    });
  });

  // ─── criticalCaseSchema ───────────────────────────────
  describe('criticalCaseSchema', () => {
    const valid = {
      caseId: 'CASE001',
      riskLevel: 'high',
      category: 'suicidal_ideation',
      description: 'This is a critical case description that is long enough.',
      actionsTaken: 'Immediate intervention was initiated.',
    };

    it('passes with valid input', () => {
      expect(criticalCaseSchema.safeParse(valid).success).toBe(true);
    });

    it('fails without caseId', () => {
      const { caseId, ...rest } = valid;
      expect(criticalCaseSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with invalid riskLevel enum', () => {
      expect(criticalCaseSchema.safeParse({ ...valid, riskLevel: 'invalid' }).success).toBe(false);
    });

    it('fails without category', () => {
      const { category, ...rest } = valid;
      expect(criticalCaseSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with description shorter than 20 chars', () => {
      expect(criticalCaseSchema.safeParse({ ...valid, description: 'Short desc.' }).success).toBe(
        false,
      );
    });

    it('fails with actionsTaken shorter than 10 chars', () => {
      expect(criticalCaseSchema.safeParse({ ...valid, actionsTaken: 'Short' }).success).toBe(false);
    });
  });

  // ─── riskAssessmentSchema ─────────────────────────────
  describe('riskAssessmentSchema', () => {
    const valid = {
      riskLevel: 'high',
      notes: 'Screening notes that are long enough.',
    };

    it('passes with valid input', () => {
      expect(riskAssessmentSchema.safeParse(valid).success).toBe(true);
    });

    it('passes with riskLevel = resolved', () => {
      expect(riskAssessmentSchema.safeParse({ ...valid, riskLevel: 'resolved' }).success).toBe(
        true,
      );
    });

    it('fails with invalid riskLevel', () => {
      expect(riskAssessmentSchema.safeParse({ ...valid, riskLevel: 'invalid' }).success).toBe(
        false,
      );
    });

    it('fails with notes shorter than 10 chars', () => {
      expect(riskAssessmentSchema.safeParse({ ...valid, notes: 'Short' }).success).toBe(false);
    });
  });

  // ─── serviceOrderSchema ───────────────────────────────
  describe('serviceOrderSchema', () => {
    const valid = {
      accountId: 'ACC001',
      service: 'EAP Counseling',
      quantity: 10,
      priority: 'normal',
    };

    it('passes with valid input', () => {
      expect(serviceOrderSchema.safeParse(valid).success).toBe(true);
    });

    it('fails without accountId', () => {
      const { accountId, ...rest } = valid;
      expect(serviceOrderSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without service', () => {
      const { service, ...rest } = valid;
      expect(serviceOrderSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with quantity less than 1', () => {
      expect(serviceOrderSchema.safeParse({ ...valid, quantity: 0 }).success).toBe(false);
    });

    it('fails with invalid priority enum', () => {
      expect(serviceOrderSchema.safeParse({ ...valid, priority: 'invalid' }).success).toBe(false);
    });
  });

  // ─── inviteUserSchema ─────────────────────────────────
  describe('inviteUserSchema', () => {
    // department removed — backend CreateUserDto has no such field
    // roleId must be a UUID (matches the actual invite page which uses roleId from the Roles API)
    const valid = {
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane@example.com',
      roleId: '550e8400-e29b-41d4-a716-446655440000',
    };

    it('passes with valid input', () => {
      expect(inviteUserSchema.safeParse(valid).success).toBe(true);
    });

    it('fails without firstName', () => {
      const { firstName, ...rest } = valid;
      expect(inviteUserSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without lastName', () => {
      const { lastName, ...rest } = valid;
      expect(inviteUserSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with invalid email', () => {
      expect(inviteUserSchema.safeParse({ ...valid, email: 'bad' }).success).toBe(false);
    });

    it('accepts any valid UUID for roleId', () => {
      expect(
        inviteUserSchema.safeParse({
          ...valid,
          roleId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        }).success,
      ).toBe(true);
    });

    it('fails with non-UUID roleId', () => {
      expect(inviteUserSchema.safeParse({ ...valid, roleId: 'not-a-uuid' }).success).toBe(false);
    });

    it('fails with empty roleId', () => {
      expect(inviteUserSchema.safeParse({ ...valid, roleId: '' }).success).toBe(false);
    });

    // --- password / confirmPassword ---

    it('passes without password (auto-generate flow)', () => {
      expect(inviteUserSchema.safeParse(valid).success).toBe(true);
    });

    it('passes with strong password and matching confirmPassword', () => {
      expect(
        inviteUserSchema.safeParse({
          ...valid,
          password: 'Str0ng@Pass1!',
          confirmPassword: 'Str0ng@Pass1!',
        }).success,
      ).toBe(true);
    });

    it('passes with empty string password (treated as omitted)', () => {
      expect(
        inviteUserSchema.safeParse({ ...valid, password: '', confirmPassword: '' }).success,
      ).toBe(true);
    });

    it('fails when password is provided but too weak (< 12 chars)', () => {
      const result = inviteUserSchema.safeParse({
        ...valid,
        password: 'Short1!',
        confirmPassword: 'Short1!',
      });
      expect(result.success).toBe(false);
    });

    it('fails when password is provided but confirmPassword does not match', () => {
      const result = inviteUserSchema.safeParse({
        ...valid,
        password: 'Str0ng@Pass1!',
        confirmPassword: 'DifferentPass1!',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path.join('.'));
        expect(paths).toContain('confirmPassword');
      }
    });

    // --- userType ---

    it('defaults userType to "others" when not provided', () => {
      const result = inviteUserSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.userType).toBe('others');
      }
    });

    it('passes with explicit userType "provider"', () => {
      expect(inviteUserSchema.safeParse({ ...valid, userType: 'provider' }).success).toBe(true);
    });

    it('passes with explicit userType "hrPoc"', () => {
      expect(inviteUserSchema.safeParse({ ...valid, userType: 'hrPoc' }).success).toBe(true);
    });

    it('fails with invalid userType', () => {
      expect(inviteUserSchema.safeParse({ ...valid, userType: 'admin' }).success).toBe(false);
    });
  });

  // ─── profileSchema ────────────────────────────────────
  describe('profileSchema', () => {
    const valid = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    };

    it('passes with valid input', () => {
      expect(profileSchema.safeParse(valid).success).toBe(true);
    });

    it('fails without firstName', () => {
      const { firstName, ...rest } = valid;
      expect(profileSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without lastName', () => {
      const { lastName, ...rest } = valid;
      expect(profileSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with invalid email', () => {
      expect(profileSchema.safeParse({ ...valid, email: 'bad' }).success).toBe(false);
    });
  });

  // ─── callLogSchema ────────────────────────────────────
  describe('callLogSchema', () => {
    const valid = {
      callerName: 'John Doe',
      callerPhone: '1234567890',
      reason: 'Requesting help',
    };

    it('passes with valid input', () => {
      expect(callLogSchema.safeParse(valid).success).toBe(true);
    });

    it('fails without callerName', () => {
      const { callerName, ...rest } = valid;
      expect(callLogSchema.safeParse(rest).success).toBe(false);
    });

    it('fails with callerPhone shorter than 10 chars', () => {
      expect(callLogSchema.safeParse({ ...valid, callerPhone: '12345' }).success).toBe(false);
    });

    it('fails without reason', () => {
      const { reason, ...rest } = valid;
      expect(callLogSchema.safeParse(rest).success).toBe(false);
    });
  });

  // ─── quickRegisterSchema ──────────────────────────────
  describe('quickRegisterSchema', () => {
    // phone is collected via local state on the page; it is NOT part of the schema
    // because the backend DTO does not accept it (see quickRegister service method)
    const valid = {
      firstName: 'Jane',
      lastName: 'Doe',
      accountId: 'ACC001',
    };

    it('passes with valid input', () => {
      expect(quickRegisterSchema.safeParse(valid).success).toBe(true);
    });

    it('fails without firstName', () => {
      const { firstName, ...rest } = valid;
      expect(quickRegisterSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without lastName', () => {
      const { lastName, ...rest } = valid;
      expect(quickRegisterSchema.safeParse(rest).success).toBe(false);
    });

    it('fails without accountId', () => {
      const { accountId, ...rest } = valid;
      expect(quickRegisterSchema.safeParse(rest).success).toBe(false);
    });
  });

  // ─── strongPasswordField — injection vectors ────────────
  describe('strongPasswordField — injection vectors', () => {
    it('rejects passwords containing HTML/script tags', () => {
      const result = resetPasswordSchema.safeParse({
        password: 'MyPass123!@<script>alert(1)</script>',
        confirmPassword: 'MyPass123!@<script>alert(1)</script>',
      });
      expect(result.success).toBe(false);
    });

    it('rejects passwords with SQL injection payload', () => {
      const result = resetPasswordSchema.safeParse({
        password: "MyPass123!@' OR 1=1 --",
        confirmPassword: "MyPass123!@' OR 1=1 --",
      });
      expect(result.success).toBe(false);
    });

    it('rejects passwords with angle brackets', () => {
      const result = resetPasswordSchema.safeParse({
        password: 'MyPass123!@<div>',
        confirmPassword: 'MyPass123!@<div>',
      });
      expect(result.success).toBe(false);
    });

    it('rejects passwords with parentheses', () => {
      const result = resetPasswordSchema.safeParse({
        password: 'MyPass123!@alert()',
        confirmPassword: 'MyPass123!@alert()',
      });
      expect(result.success).toBe(false);
    });

    it('accepts valid strong password with only allowed special chars', () => {
      const result = resetPasswordSchema.safeParse({
        password: 'MyStr0ng!Pass#',
        confirmPassword: 'MyStr0ng!Pass#',
      });
      expect(result.success).toBe(true);
    });
  });

  // ─── emailField — sub-addressing domain policy ──────────
  describe('emailField (sub-address policy)', () => {
    const schema = emailField();

    it('allows plain email on any domain', () => {
      expect(schema.safeParse('user@gmail.com').success).toBe(true);
      expect(schema.safeParse('user@yahoo.com').success).toBe(true);
      expect(schema.safeParse('user@powervisioneap.com').success).toBe(true);
    });

    it('allows + sub-address on powervisioneap.com', () => {
      expect(schema.safeParse('mikee.quimson+admin@powervisioneap.com').success).toBe(true);
      expect(schema.safeParse('user+test@powervisioneap.com').success).toBe(true);
    });

    it('rejects + sub-address on external domains', () => {
      expect(schema.safeParse('user+tag@gmail.com').success).toBe(false);
      expect(schema.safeParse('user+tag@yahoo.com').success).toBe(false);
      expect(schema.safeParse('user+tag@company.com').success).toBe(false);
    });

    it('rejects invalid email format', () => {
      expect(schema.safeParse('notanemail').success).toBe(false);
      expect(schema.safeParse('').success).toBe(false);
    });
  });

  // ─── workingHoursSchema ───────────────────────────────
  describe('workingHoursSchema', () => {
    const valid = { startTime: '09:00', endTime: '17:00' };

    it('passes with valid input (defaults: isRecurring=true, isBlocked=false)', () => {
      const result = workingHoursSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.isRecurring).toBe(true);
        expect(result.data.isBlocked).toBe(false);
      }
    });

    it('dayOfWeek is optional — omitted passes', () => {
      expect(workingHoursSchema.safeParse(valid).success).toBe(true);
    });

    it('dayOfWeek accepts 0 (Sunday, boundary)', () => {
      expect(workingHoursSchema.safeParse({ ...valid, dayOfWeek: 0 }).success).toBe(true);
    });

    it('dayOfWeek accepts 6 (Saturday, boundary)', () => {
      expect(workingHoursSchema.safeParse({ ...valid, dayOfWeek: 6 }).success).toBe(true);
    });

    it('dayOfWeek rejects -1', () => {
      expect(workingHoursSchema.safeParse({ ...valid, dayOfWeek: -1 }).success).toBe(false);
    });

    it('dayOfWeek rejects 7', () => {
      expect(workingHoursSchema.safeParse({ ...valid, dayOfWeek: 7 }).success).toBe(false);
    });

    it('startTime is required — reject omitted', () => {
      const { startTime, ...rest } = valid;
      expect(workingHoursSchema.safeParse(rest).success).toBe(false);
    });

    it('startTime is required — reject empty string', () => {
      expect(workingHoursSchema.safeParse({ ...valid, startTime: '' }).success).toBe(false);
    });

    it('endTime is required — reject omitted', () => {
      const { endTime, ...rest } = valid;
      expect(workingHoursSchema.safeParse(rest).success).toBe(false);
    });

    it('endTime is required — reject empty string', () => {
      expect(workingHoursSchema.safeParse({ ...valid, endTime: '' }).success).toBe(false);
    });

    it('isRecurring is optional, defaults to true', () => {
      const result = workingHoursSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.isRecurring).toBe(true);
      }
    });

    it('specificDate is optional string', () => {
      expect(workingHoursSchema.safeParse({ ...valid, specificDate: '2026-04-15' }).success).toBe(
        true,
      );
      expect(workingHoursSchema.safeParse(valid).success).toBe(true);
    });

    it('isBlocked is optional, defaults to false', () => {
      const result = workingHoursSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.isBlocked).toBe(false);
      }
    });

    it('reason is optional string', () => {
      expect(workingHoursSchema.safeParse({ ...valid, reason: 'Holiday' }).success).toBe(true);
      expect(workingHoursSchema.safeParse(valid).success).toBe(true);
    });
  });

  // ─── serviceAssignmentSchema ──────────────────────────
  describe('serviceAssignmentSchema', () => {
    const valid = {
      providerId: '550e8400-e29b-41d4-a716-446655440000',
      accountId: '550e8400-e29b-41d4-a716-446655440001',
      startDate: '2026-04-01',
    };

    it('passes with valid input (defaults: isPrimary=false)', () => {
      const result = serviceAssignmentSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.isPrimary).toBe(false);
      }
    });

    it('providerId required — reject omitted', () => {
      const { providerId, ...rest } = valid;
      expect(serviceAssignmentSchema.safeParse(rest).success).toBe(false);
    });

    it('providerId required — reject non-UUID with correct error message', () => {
      const result = serviceAssignmentSchema.safeParse({ ...valid, providerId: 'not-uuid' });
      expect(result.success).toBe(false);
      if (!result.success) {
        const issue = result.error.issues.find((i) => i.path.includes('providerId'));
        expect(issue?.message).toBe('Please select a provider');
      }
    });

    it('accountId required — reject omitted', () => {
      const { accountId, ...rest } = valid;
      expect(serviceAssignmentSchema.safeParse(rest).success).toBe(false);
    });

    it('accountId required — reject non-UUID with correct error message', () => {
      const result = serviceAssignmentSchema.safeParse({ ...valid, accountId: 'not-uuid' });
      expect(result.success).toBe(false);
      if (!result.success) {
        const issue = result.error.issues.find((i) => i.path.includes('accountId'));
        expect(issue?.message).toBe('Please select an account');
      }
    });

    it('serviceCodeId optional — accept valid UUID', () => {
      expect(
        serviceAssignmentSchema.safeParse({
          ...valid,
          serviceCodeId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        }).success,
      ).toBe(true);
    });

    it('serviceCodeId optional — accept empty string', () => {
      expect(serviceAssignmentSchema.safeParse({ ...valid, serviceCodeId: '' }).success).toBe(true);
    });

    it('serviceCodeId optional — accept omission', () => {
      expect(serviceAssignmentSchema.safeParse(valid).success).toBe(true);
    });

    it('isPrimary optional, defaults to false', () => {
      const result = serviceAssignmentSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.isPrimary).toBe(false);
      }
    });

    it('startDate required — reject omitted', () => {
      const { startDate, ...rest } = valid;
      expect(serviceAssignmentSchema.safeParse(rest).success).toBe(false);
    });

    it('startDate required — reject empty string', () => {
      expect(serviceAssignmentSchema.safeParse({ ...valid, startDate: '' }).success).toBe(false);
    });

    it('endDate is optional', () => {
      expect(serviceAssignmentSchema.safeParse({ ...valid, endDate: '2027-03-31' }).success).toBe(
        true,
      );
      expect(serviceAssignmentSchema.safeParse(valid).success).toBe(true);
    });
  });

  // ─── emailTemplateCreateSchema ─────────────────────────
  // `code` is auto-generated from name via toTemplateCode() — not user-editable.
  describe('emailTemplateCreateSchema', () => {
    const valid = {
      name: 'Welcome Email',
      subject: 'Welcome to PowerVision EAP',
      bodyHtml: '<p>Hello {{firstName}},</p>',
    };

    it('passes with valid required fields only', () => {
      const result = emailTemplateCreateSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it('defaults isActive to true when omitted', () => {
      const result = emailTemplateCreateSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.isActive).toBe(true);
      }
    });

    it('rejects empty name', () => {
      expect(emailTemplateCreateSchema.safeParse({ ...valid, name: '' }).success).toBe(false);
    });

    it('rejects empty subject', () => {
      expect(emailTemplateCreateSchema.safeParse({ ...valid, subject: '' }).success).toBe(false);
    });

    it('rejects empty bodyHtml', () => {
      expect(emailTemplateCreateSchema.safeParse({ ...valid, bodyHtml: '' }).success).toBe(false);
    });

    it('accepts optional bodyText', () => {
      expect(
        emailTemplateCreateSchema.safeParse({ ...valid, bodyText: 'Plain text version' }).success,
      ).toBe(true);
    });

    it('accepts optional variables array', () => {
      expect(
        emailTemplateCreateSchema.safeParse({ ...valid, variables: ['firstName', 'accountName'] })
          .success,
      ).toBe(true);
    });

    it('accepts optional accountId as UUID', () => {
      expect(
        emailTemplateCreateSchema.safeParse({
          ...valid,
          accountId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        }).success,
      ).toBe(true);
    });

    it('accepts optional accountId as empty string', () => {
      expect(emailTemplateCreateSchema.safeParse({ ...valid, accountId: '' }).success).toBe(true);
    });

    it('rejects accountId that is not a UUID or empty string', () => {
      expect(
        emailTemplateCreateSchema.safeParse({ ...valid, accountId: 'not-a-uuid' }).success,
      ).toBe(false);
    });

    it('does not include code in the schema — unknown props are stripped', () => {
      const result = emailTemplateCreateSchema.safeParse({ ...valid, code: 'welcome_email' });
      expect(result.success).toBe(true);
    });

    it('passes with all optional fields', () => {
      const result = emailTemplateCreateSchema.safeParse({
        ...valid,
        bodyText: 'Plain text',
        variables: ['firstName'],
        headerHtml: '<header>Logo</header>',
        footerHtml: '<footer>Disclaimer</footer>',
        isActive: false,
        accountId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      });
      expect(result.success).toBe(true);
    });
  });

  // ─── emailTemplateEditSchema ──────────────────────────
  // `code` was removed from the schema — it is now auto-generated from the
  // template name on create, and read-only (not editable) on edit.
  describe('emailTemplateEditSchema', () => {
    const valid = {
      name: 'Welcome',
      subject: 'Hello',
      bodyHtml: '<p>Hi</p>',
    };

    it('passes with valid input (defaults: isActive=true)', () => {
      const result = emailTemplateEditSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.isActive).toBe(true);
      }
    });

    it('strips unknown properties like code (not in schema)', () => {
      const result = emailTemplateEditSchema.safeParse({ ...valid, code: 'welcome_email' });
      expect(result.success).toBe(true);
    });

    it('name required min 1', () => {
      expect(emailTemplateEditSchema.safeParse({ ...valid, name: '' }).success).toBe(false);
    });

    it('subject required min 1', () => {
      expect(emailTemplateEditSchema.safeParse({ ...valid, subject: '' }).success).toBe(false);
    });

    it('bodyHtml required min 1', () => {
      expect(emailTemplateEditSchema.safeParse({ ...valid, bodyHtml: '' }).success).toBe(false);
    });

    it('bodyText is optional string', () => {
      expect(emailTemplateEditSchema.safeParse({ ...valid, bodyText: 'Plain text' }).success).toBe(
        true,
      );
      expect(emailTemplateEditSchema.safeParse(valid).success).toBe(true);
    });

    it('variables is optional array of strings', () => {
      expect(
        emailTemplateEditSchema.safeParse({ ...valid, variables: ['firstName', 'lastName'] })
          .success,
      ).toBe(true);
      expect(emailTemplateEditSchema.safeParse(valid).success).toBe(true);
    });

    it('isActive optional, defaults to true', () => {
      const result = emailTemplateEditSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.isActive).toBe(true);
      }
    });

    it('accountId optional — accept valid UUID', () => {
      expect(
        emailTemplateEditSchema.safeParse({
          ...valid,
          accountId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        }).success,
      ).toBe(true);
    });

    it('accountId optional — accept empty string', () => {
      expect(emailTemplateEditSchema.safeParse({ ...valid, accountId: '' }).success).toBe(true);
    });

    it('accountId optional — accept omission', () => {
      expect(emailTemplateEditSchema.safeParse(valid).success).toBe(true);
    });
  });

  // ─── counselorSchema ──────────────────────────────────
  describe('counselorSchema', () => {
    const valid = {
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane@test.com',
    };

    it('passes with valid input', () => {
      expect(counselorSchema.safeParse(valid).success).toBe(true);
    });

    it('firstName required — reject omitted', () => {
      const { firstName, ...rest } = valid;
      expect(counselorSchema.safeParse(rest).success).toBe(false);
    });

    it('lastName required — reject omitted', () => {
      const { lastName, ...rest } = valid;
      expect(counselorSchema.safeParse(rest).success).toBe(false);
    });

    it('email required — reject invalid email', () => {
      expect(counselorSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false);
    });

    it('phone is optional string', () => {
      expect(counselorSchema.safeParse({ ...valid, phone: '555-1234' }).success).toBe(true);
      expect(counselorSchema.safeParse(valid).success).toBe(true);
    });

    it('workPhone is optional string', () => {
      expect(counselorSchema.safeParse({ ...valid, workPhone: '+6328881234' }).success).toBe(true);
      expect(counselorSchema.safeParse(valid).success).toBe(true);
    });

    it('licenseNumber is optional string', () => {
      expect(counselorSchema.safeParse({ ...valid, licenseNumber: 'LIC-001' }).success).toBe(true);
      expect(counselorSchema.safeParse(valid).success).toBe(true);
    });

    it('licenseType is optional string', () => {
      expect(counselorSchema.safeParse({ ...valid, licenseType: 'LPC' }).success).toBe(true);
      expect(counselorSchema.safeParse(valid).success).toBe(true);
    });

    it('specializations is optional array', () => {
      expect(
        counselorSchema.safeParse({ ...valid, specializations: ['anxiety', 'depression'] }).success,
      ).toBe(true);
      expect(counselorSchema.safeParse(valid).success).toBe(true);
    });

    it('providerStatus is optional string', () => {
      expect(counselorSchema.safeParse({ ...valid, providerStatus: 'active' }).success).toBe(true);
      expect(counselorSchema.safeParse(valid).success).toBe(true);
    });
  });

  // ─── outlookAuthSchema ────────────────────────────────
  describe('outlookAuthSchema', () => {
    const valid = {
      clientId: 'app-id-123',
      tenantId: 'tenant-456',
      redirectUri: 'https://app.com/callback',
    };

    it('passes with valid input', () => {
      expect(outlookAuthSchema.safeParse(valid).success).toBe(true);
    });

    it('clientId required min 1 — reject empty string', () => {
      expect(outlookAuthSchema.safeParse({ ...valid, clientId: '' }).success).toBe(false);
    });

    it('tenantId required min 1 — reject empty string', () => {
      expect(outlookAuthSchema.safeParse({ ...valid, tenantId: '' }).success).toBe(false);
    });

    it('redirectUri required valid URL — reject non-URL', () => {
      expect(outlookAuthSchema.safeParse({ ...valid, redirectUri: 'not-a-url' }).success).toBe(
        false,
      );
    });

    it('redirectUri required valid URL — reject empty string', () => {
      expect(outlookAuthSchema.safeParse({ ...valid, redirectUri: '' }).success).toBe(false);
    });

    it('redirectUri accepts a valid HTTPS URL', () => {
      expect(
        outlookAuthSchema.safeParse({ ...valid, redirectUri: 'https://example.com' }).success,
      ).toBe(true);
    });
  });
});
