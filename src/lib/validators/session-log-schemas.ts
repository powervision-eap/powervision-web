import { z } from 'zod';

// SYNC: matches fields submitted via sessionsService.create() + sessionsService.complete()
// in providers/sessions/log/page.tsx
export const sessionLogFormSchema = z.object({
  sessionDate: z.string().min(1, 'Session date is required'),
  sessionTime: z.string().min(1, 'Session time is required'),
  duration: z.coerce.number().int().min(1, 'Duration must be at least 1 minute').default(60),
  sessionMode: z.string().min(1, 'Modality is required'),
  sessionType: z.enum(['individual', 'couple', 'family', 'group']).default('individual'),
  sessionStatus: z.enum(['completed', 'no_show', 'cancelled']).default('completed'),
  notes: z.string().optional(),
});

export type SessionLogFormData = z.infer<typeof sessionLogFormSchema>;
