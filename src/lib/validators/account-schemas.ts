import { z } from 'zod';

export const createAccountSchema = z.object({
  name: z.string().min(2, 'Account name is required (min 2 chars)'),
  companyCode: z
    .string()
    .regex(/^[A-Z0-9-]*$/, 'Must be uppercase alphanumeric with hyphens')
    .optional()
    .or(z.literal('')),
  industry: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().default('PH'),
  zipCode: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  categorySetId: z.string().uuid().optional().or(z.literal('')),
  accountType: z.string().optional(),
  vatStatus: z.string().optional(),
  alias: z.string().optional(),
  primaryOffice: z.string().optional(),
  inceptionDate: z.string().optional(),
  managerId: z.string().uuid().optional().or(z.literal('')),
  parentAccountId: z.string().uuid().optional().or(z.literal('')),
  billingSameAsMailing: z.boolean().default(false),
  billingAddress: z.string().optional(),
  billingCity: z.string().optional(),
  billingState: z.string().optional(),
  billingZipCode: z.string().optional(),
  billingCountry: z.string().optional(),
});

export type CreateAccountFormData = z.infer<typeof createAccountSchema>;

export const createContractSchema = z
  .object({
    contractNumber: z.string().min(1, 'Contract number is required'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    sessionLimit: z.coerce.number().int().min(0),
    programType: z.string().optional(),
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
