import { z } from 'zod';
import { emailField } from '../validators';

// ---------------------------------------------------------------------------
// Nested array entry schemas
// ---------------------------------------------------------------------------

export const licenseEntrySchema = z.object({
  licenseNumber: z.string().optional(),
  licenseType: z.string().optional(),
  licenseExpiration: z.string().optional(),
});

export const educationEntrySchema = z.object({
  degree: z.string().optional(),
  institution: z.string().optional(),
  fieldOfStudy: z.string().optional(),
  yearGraduated: z.string().optional(),
});

export const certificationEntrySchema = z.object({
  certificationName: z.string().optional(),
  issuingOrganization: z.string().optional(),
  certificationNumber: z.string().optional(),
  issueDate: z.string().optional(),
  expiryDate: z.string().optional(),
});

// ---------------------------------------------------------------------------
// Base provider schema — shared fields between create and edit
// ---------------------------------------------------------------------------

export const providerFormBaseSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: emailField(),
  phone: z.string().optional(),
  workPhone: z.string().optional(),
  title: z.string().optional(),
  providerTypeValue: z.string().min(1, 'Provider type is required'),
  providerStatus: z.string().min(1, 'Provider status is required'),
  personnelId: z.string().optional(),
  team: z.string().optional(),
  specializationNotes: z.string().optional(),
  specializations: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional(),
  licenses: z.array(licenseEntrySchema).optional(),
  educations: z.array(educationEntrySchema).optional(),
  certifications: z.array(certificationEntrySchema).optional(),
  bio: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export type ProviderFormBaseData = z.infer<typeof providerFormBaseSchema>;

// ---------------------------------------------------------------------------
// Shared license refinement — applied to both create and edit schemas.
// Full-time providers must supply a complete primary license entry.
// ---------------------------------------------------------------------------

function refineLicenseForStatus(
  data: {
    providerStatus?: string;
    licenses?: { licenseNumber?: string; licenseType?: string; licenseExpiration?: string }[];
  },
  ctx: z.RefinementCtx,
): void {
  if (data.providerStatus !== 'full_time') return;

  const licenses = data.licenses ?? [];

  // Mirror backend validateLicenseForStatus: pass if ANY entry has all three fields.
  // This prevents trapping providers whose complete license is at index > 0.
  const hasAnyComplete = licenses.some(
    (l) => l.licenseNumber?.trim() && l.licenseType?.trim() && l.licenseExpiration?.trim(),
  );
  if (hasAnyComplete) return;

  // No complete license entry — surface errors on the primary (index 0) entry
  const primary = licenses[0];
  if (!primary?.licenseNumber?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'License number is required for full-time providers',
      path: ['licenses', 0, 'licenseNumber'],
    });
  }
  if (!primary?.licenseType?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'License type is required for full-time providers',
      path: ['licenses', 0, 'licenseType'],
    });
  }
  if (!primary?.licenseExpiration?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'License expiration is required for full-time providers',
      path: ['licenses', 0, 'licenseExpiration'],
    });
  }
}

// ---------------------------------------------------------------------------
// Create provider schema — extends base with user-linking fields
// ---------------------------------------------------------------------------

export const createProviderFormSchema = providerFormBaseSchema
  .extend({
    linkedUserId: z.string().uuid().optional().or(z.literal('')),
    userMode: z.enum(['link', 'create']).default('link'),
  })
  .superRefine((data, ctx) => {
    // When linking to an existing user, linkedUserId is required
    if (data.userMode === 'link' && (!data.linkedUserId || data.linkedUserId === '')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please select a user to link this provider to.',
        path: ['linkedUserId'],
      });
    }
    refineLicenseForStatus(data, ctx);
  });

// ---------------------------------------------------------------------------
// Edit provider schema — same as base + license refinement
// ---------------------------------------------------------------------------

export const editProviderFormSchema = providerFormBaseSchema.superRefine(refineLicenseForStatus);

export type CreateProviderFormData = z.infer<typeof createProviderFormSchema>;
export type EditProviderFormData = z.infer<typeof editProviderFormSchema>;

// ---------------------------------------------------------------------------
// Provider availability schema — recurring working hours slot
// ---------------------------------------------------------------------------

export const providerAvailabilitySchema = z
  .object({
    dayOfWeek: z.number().int().min(0).max(6),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Start time must be in HH:MM format'),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, 'End time must be in HH:MM format'),
    isRecurring: z.boolean().default(true),
    isBlocked: z.boolean().default(false),
    reason: z.string().optional(),
  })
  .refine((data) => data.startTime < data.endTime, {
    message: 'End time must be after start time',
    path: ['endTime'],
  });

export type ProviderAvailabilityFormData = z.infer<typeof providerAvailabilitySchema>;
