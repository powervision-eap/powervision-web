import { z } from 'zod';

// SYNC: matches backend CreateReferenceItemDto
// Note: value, sortOrder, and isSystem are derived/defaulted server-side.
// Frontend only exposes categoryName (human input → snake_case derived), label, isActive.
export const referenceItemSchema = z.object({
  // Human-readable category input — converted to snake_case before API call
  categoryName: z
    .string()
    .min(1, 'Category is required')
    .max(100, 'Category must be 100 characters or fewer'),
  label: z.string().min(1, 'Name is required').max(255, 'Name must be 255 characters or fewer'),
  isActive: z.boolean().default(true),
});

export type ReferenceItemFormData = z.infer<typeof referenceItemSchema>;
