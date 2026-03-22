import { z } from 'zod';

// SYNC: matches backend SOURCE_TRIGGER_TYPE enum
const SOURCE_TRIGGER_TYPES = ['work', 'partner', 'family', 'personal', 'no_show'] as const;

export const sourceTriggerSchema = z
  .object({
    name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or fewer'),
    code: z.string().min(1, 'Code is required').max(20, 'Code must be 20 characters or fewer'),
    description: z
      .string()
      .max(500, 'Description must be 500 characters or fewer')
      .optional()
      .or(z.literal('')),
    type: z.enum(SOURCE_TRIGGER_TYPES).optional().or(z.literal('')),
    sequence: z.coerce.number().int().min(0).default(0),
    isActive: z.boolean().default(true),
    parentTriggerId: z.string().uuid().optional().or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    // Type is required only for top-level triggers (no parent)
    if (!data.parentTriggerId && (!data.type || data.type === '')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please select a type',
        path: ['type'],
      });
    }
  });

export type SourceTriggerFormData = z.infer<typeof sourceTriggerSchema>;
