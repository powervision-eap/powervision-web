import { z } from 'zod';

// ═══════════════════════════════════════════════════════════════════════════════
// PowerVision BFF - Runtime Backend Response Validation
// ═══════════════════════════════════════════════════════════════════════════════
//
// NOTE: These schemas are currently NOT USED in runtime validation.
// They were created as part of tech debt remediation but enforcement was deferred
// because the BFF routes handle various edge cases (missing tokens, flat vs wrapped
// responses) that are difficult to capture in strict Zod unions without breaking
// existing tests. Runtime enforcement should be added in a future PR with proper
// discriminated unions and stakeholder input on error handling strategy.
//
// Current state: BFF routes use plain JSON.parse with TypeScript type assertions.
// Future work: Call validateBackendResponse() in each route's try block.
//
// All backend responses follow NestJS TransformInterceptor pattern:
//   Success: { data: <payload> }
//   Error:   { message: string, statusCode: number }
// ═══════════════════════════════════════════════════════════════════════════════

// ── Common Schemas ─────────────────────────────────────────────────────────────

/** User object returned by backend (includes roleEntity for RBAC) */
const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.string(),
  roleId: z.string().optional(),
  roleEntity: z
    .object({
      name: z.string(),
      displayName: z.string(),
      adminAccess: z.boolean(),
      cmsAccess: z.boolean(),
      mobileAccess: z.boolean(),
      permissionsVersion: z.number(),
    })
    .nullable()
    .optional(),
});

/** Error response shape (not wrapped by TransformInterceptor) */
const ErrorResponseSchema = z.object({
  message: z.string(),
  statusCode: z.number().optional(),
  error: z.string().optional(),
});

// ── Auth Endpoint Schemas ──────────────────────────────────────────────────────

/** POST /auth/login - Success with tokens (all fields optional for flexibility) */
const LoginSuccessSchema = z.object({
  data: z.object({
    accessToken: z.string().optional(),
    refreshToken: z.string().optional(),
    user: UserSchema.optional(),
  }),
});

/** POST /auth/login - Requires OTP */
const LoginOtpRequiredSchema = z.object({
  data: z.object({
    requiresOtp: z.boolean().optional(),
    requiresMfa: z.boolean().optional(),
    tempToken: z.string().optional(),
  }),
});

/** POST /auth/login - Requires password change */
const LoginPasswordChangeSchema = z.object({
  data: z.object({
    requiresPasswordChange: z.boolean(),
    tempToken: z.string().optional(),
  }),
});

/** POST /auth/login - Discriminated union */
export const LoginResponseSchema = z.union([
  LoginSuccessSchema,
  LoginOtpRequiredSchema,
  LoginPasswordChangeSchema,
  ErrorResponseSchema,
]);

/** POST /auth/refresh - Token refresh response (flexible - handles wrapped and flat) */
export const RefreshResponseSchema = z.union([
  z.object({
    data: z.object({
      accessToken: z.string().optional(),
      refreshToken: z.string().optional(),
    }),
  }),
  // Flat response (no data wrapper) - backward compatibility
  z.object({
    accessToken: z.string().optional(),
    refreshToken: z.string().optional(),
  }),
  ErrorResponseSchema,
]);

/** GET /auth/profile - User profile response */
export const ProfileResponseSchema = z.union([
  z.object({
    data: UserSchema,
  }),
  ErrorResponseSchema,
]);

/** POST /auth/verify-mfa - OTP verification response (flexible fields) */
const OtpSuccessSchema = z.object({
  data: z.object({
    accessToken: z.string().optional(),
    refreshToken: z.string().optional(),
    user: UserSchema.optional(),
  }),
});

const OtpPasswordChangeSchema = z.object({
  data: z.object({
    requiresPasswordChange: z.boolean(),
    tempToken: z.string(),
  }),
});

export const OtpVerifyResponseSchema = z.union([
  OtpSuccessSchema,
  OtpPasswordChangeSchema,
  ErrorResponseSchema,
]);

/** POST /auth/set-initial-password - Flexible for various response shapes */
export const SetInitialPasswordResponseSchema = z.union([
  z.object({
    data: z.object({
      accessToken: z.string().optional(),
      refreshToken: z.string().optional(),
      user: UserSchema.optional(),
    }),
  }),
  ErrorResponseSchema,
]);

/** Simple message-only responses (otp/resend, password change, password reset) */
export const MessageResponseSchema = z.union([
  z.object({
    message: z.string(),
  }),
  z.object({
    data: z.object({
      message: z.string(),
    }),
  }),
  ErrorResponseSchema,
]);

/** Generic API v1 response - flexible for various data shapes */
export const GenericApiResponseSchema = z.union([
  z.object({
    data: z.unknown(), // Intentionally flexible for diverse v1 endpoints
  }),
  z.object({
    message: z.string().optional(),
    statusCode: z.number().optional(),
  }),
]);

// ── Helper Functions ───────────────────────────────────────────────────────────

/**
 * Validate backend response against a schema.
 * Throws ZodError if validation fails.
 */
export function validateBackendResponse<T>(data: unknown, schema: z.ZodSchema<T>): T {
  return schema.parse(data);
}

/**
 * Safe validation that returns success/error result instead of throwing.
 * Useful when you want to handle validation errors gracefully.
 */
export function safeValidateBackendResponse<T>(
  data: unknown,
  schema: z.ZodSchema<T>,
): { success: true; data: T } | { success: false; error: z.ZodError } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error };
}
