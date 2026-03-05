import { z } from 'zod';

export const BackendResponseSchema = z.object({
  statusCode: z.number().optional(),
  message: z.string().optional(),
  data: z.any().optional(),
  error: z.string().optional(),
});

export const SignalRNegotiateSchema = z.object({
  url: z.string().url(),
  accessToken: z.string(),
});

export function validateBackendResponse<T>(data: unknown, schema: z.ZodSchema<T>): T {
  return schema.parse(data);
}
