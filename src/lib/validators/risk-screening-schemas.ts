import { z } from 'zod';

// SYNC: matches fields submitted via criticalCasesService.review() and
// criticalCasesService.update() in critical-cases/[id]/assess/page.tsx
export const riskScreeningSchema = z.object({
  updatedRiskLevel: z.enum(['low', 'medium', 'high', 'critical', 'resolved'], {
    required_error: 'Risk level is required',
  }),
  screeningNotes: z
    .string()
    .min(10, 'Screening notes must be at least 10 characters')
    .max(5000, 'Screening notes must be 5000 characters or fewer'),
});

export type RiskScreeningFormData = z.infer<typeof riskScreeningSchema>;
