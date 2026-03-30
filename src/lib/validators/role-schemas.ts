import { z } from 'zod';

export const createRoleSchema = z.object({
  name: z
    .string()
    .min(1, 'Role key is required')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores are allowed'),
  displayName: z.string().min(1, 'Display name is required'),
  description: z.string().optional().default(''),
  adminAccess: z.boolean().default(false),
  cmsAccess: z.boolean().default(true),
  mobileAccess: z.boolean().default(false),
});

export type CreateRoleFormData = z.infer<typeof createRoleSchema>;

export const editRoleSchema = z.object({
  displayName: z.string().min(1, 'Display name is required'),
  description: z.string().optional().default(''),
  adminAccess: z.boolean().default(false),
  cmsAccess: z.boolean().default(true),
  mobileAccess: z.boolean().default(false),
});

export type EditRoleFormData = z.infer<typeof editRoleSchema>;
