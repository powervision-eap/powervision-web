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
// Main provider schema — SYNC with backend CreateProviderDto
// ---------------------------------------------------------------------------

export const createProviderFormSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: emailField(),
    phone: z.string().optional(),
    workPhone: z.string().optional(),
    title: z.string().optional(),
    providerTypeValue: z.string().min(1, 'Provider type is required'),
    providerStatus: z.string().optional().default('active'),
    personnelId: z.string().optional(),
    team: z.string().optional(),
    specializationNotes: z.string().optional(),
    specializations: z.array(z.string()).optional(),
    languages: z.array(z.string()).optional(),
    dialects: z.array(z.string()).optional(),
    licenses: z.array(licenseEntrySchema).optional(),
    educations: z.array(educationEntrySchema).optional(),
    certifications: z.array(certificationEntrySchema).optional(),
    bio: z.string().optional(),
    maxCaseload: z.coerce.number().int().min(1).optional(),
    linkedUserId: z.string().uuid().optional().or(z.literal('')),
    userMode: z.enum(['link', 'create']).default('link'),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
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
  });

// ---------------------------------------------------------------------------
// Edit provider schema — no linkedUserId / userMode (provider already linked)
// Provider Type is required on the edit form (marked with asterisk)
// ---------------------------------------------------------------------------

export const editProviderFormSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: emailField(),
  phone: z.string().optional(),
  workPhone: z.string().optional(),
  title: z.string().optional(),
  providerTypeValue: z.string().min(1, 'Provider type is required'),
  providerStatus: z.string().optional().default('active'),
  personnelId: z.string().optional(),
  team: z.string().optional(),
  specializationNotes: z.string().optional(),
  specializations: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional(),
  dialects: z.array(z.string()).optional(),
  licenses: z.array(licenseEntrySchema).optional(),
  educations: z.array(educationEntrySchema).optional(),
  certifications: z.array(certificationEntrySchema).optional(),
  bio: z.string().optional(),
  maxCaseload: z.coerce.number().int().min(1).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export type CreateProviderFormData = z.infer<typeof createProviderFormSchema>;
export type EditProviderFormData = z.infer<typeof editProviderFormSchema>;
