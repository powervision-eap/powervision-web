import { z } from 'zod';
import { emailField } from '../validators';

// E.164 international phone format — required for PhoneInput component
// Allows optional leading +, then 8-15 digits.
// PhoneInput normalises to E.164 on blur; empty string passes as "not yet entered".
const e164Phone = z
  .string()
  .min(1, 'Phone number is required')
  .regex(/^\+[1-9]\d{7,14}$/, 'Please enter a valid phone number in international format');

// SYNC: matches backend CreateAccountPocDto
export const ACCOUNT_POC_STATUS = ['pending', 'active', 'inactive'] as const;
export type AccountPocStatus = (typeof ACCOUNT_POC_STATUS)[number];

export const pocFormSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  email: emailField('email address'),
  phone: e164Phone,
  designation: z.string().min(1, 'POC type is required'),
  department: z.string().optional(),
  address: z.string().optional(), // used as "description" in the POC form
  isPrimary: z.boolean().optional().default(false),
  authorizations: z.array(z.string()).optional(),
  status: z.enum(ACCOUNT_POC_STATUS).optional(),
});

export type PocFormData = z.infer<typeof pocFormSchema>;
