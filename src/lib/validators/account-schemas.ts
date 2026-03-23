import { z } from 'zod';

// createAccountSchema and CreateAccountFormData removed — orphaned duplicate
// never imported by any page. The authoritative schema lives in
// src/lib/validators.ts as `accountSchema`.

export const createContractSchema = z
  .object({
    contractNumber: z.string().min(1, 'Contract number is required'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    sessionLimit: z.coerce.number().int().min(0).default(0),
    programType: z.string().min(1, 'Plan type is required'),
    dependentsIncluded: z.boolean().default(false),
    postEmploymentDays: z.coerce.number().int().min(0).default(0),
    description: z.string().optional(),
    contractType: z.string().optional(),
    clientType: z.string().optional(),
    currency: z.string().min(1, 'Currency is required').default('PHP'),
    rate: z.coerce.number().min(0).optional(),
    rateType: z.string().optional(),
    dataDestructionRequired: z.boolean().default(false),
    retentionPeriodMonths: z.coerce.number().int().min(1).max(120).optional(),
    premiumAccess: z.boolean().default(false),
    contractedHeadcount: z.coerce.number().int().min(0, 'Contracted headcount must be ≥ 0'),
    mobilizationFee: z.coerce.number().min(0).nullable().optional(),
    mobilizationFeeNotes: z.string().optional(),
    billingFrequency: z
      .enum(['monthly', 'quarterly', 'semi_annual', 'annual', 'one_time'])
      .optional(),
    billingTiming: z.enum(['advance', 'arrears']).optional(),
    postEmploymentSessionsAllowed: z.coerce.number().int().min(0).nullable().optional(),
    casesCompletionWindowMonths: z.coerce.number().int().min(1).nullable().optional(),
    isExtension: z.boolean().default(false),
    serviceTypeAllocations: z
      .array(
        z.object({
          serviceCodeId: z.string().uuid(),
          billingType: z.enum(['plan', 'ppu']),
          // New dynamic-modality format
          modalities: z.array(z.string().min(1)).optional(),
          modalityPrices: z.record(z.number().min(0).nullable()).optional(),
          // Legacy fields (backward compat)
          modality: z.string().optional(),
          faceToFacePrice: z.number().min(0).nullable().optional(),
          onlinePrice: z.number().min(0).nullable().optional(),
          sessionLimit: z.number().int().min(0).nullable(),
        }),
      )
      .optional(),
  })
  .refine(
    (data) => {
      if (data.dataDestructionRequired && !data.retentionPeriodMonths) {
        return false;
      }
      return true;
    },
    {
      message: 'Retention period (months) is required when data destruction is required',
      path: ['retentionPeriodMonths'],
    },
  );

export type CreateContractFormData = z.infer<typeof createContractSchema>;

// ---------------------------------------------------------------------------
// Extend Contract dialog schema
// ---------------------------------------------------------------------------

export const extendContractSchema = z.object({
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
});

export type ExtendContractFormData = z.infer<typeof extendContractSchema>;
