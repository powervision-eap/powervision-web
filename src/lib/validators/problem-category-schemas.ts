import { z } from 'zod';

export const problemCategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or fewer'),
  code: z.string().min(1, 'Code is required').max(20, 'Code must be 20 characters or fewer'),
  description: z.string().max(500).optional().or(z.literal('')),
  categorySetId: z.string().uuid().optional().or(z.literal('')),
  parentCategoryId: z.string().uuid().optional().or(z.literal('')),
  type: z.enum(['personal', 'work', 'family', 'partner']).optional(),
  sequence: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export type ProblemCategoryFormData = z.infer<typeof problemCategorySchema>;
