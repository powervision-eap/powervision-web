import { z } from 'zod';

export const problemCategorySchema = z.object({
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  description: z.string().max(500).optional().or(z.literal('')),
  categorySetId: z.string().uuid().optional().or(z.literal('')),
  type: z.enum(['personal', 'work', 'family']).optional(),
  sequence: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export type ProblemCategoryFormData = z.infer<typeof problemCategorySchema>;

export const problemSubcategorySchema = z.object({
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  description: z.string().max(500).optional().or(z.literal('')),
  isActive: z.boolean().default(true),
});

export type ProblemSubcategoryFormData = z.infer<typeof problemSubcategorySchema>;
