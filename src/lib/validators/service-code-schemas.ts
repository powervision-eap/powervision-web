import { z } from 'zod';

export const serviceCodeSchema = z.object({
  code: z.string().min(1).max(20, 'Code max 20 chars'),
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional().or(z.literal('')),
  category: z.string().min(1, 'Category is required'),
  requestProcessorEmail: z.string().email('Invalid email').optional().or(z.literal('')),
  isBillable: z.boolean().default(true),
  isActive: z.boolean().default(true),
});

export type ServiceCodeFormData = z.infer<typeof serviceCodeSchema>;
