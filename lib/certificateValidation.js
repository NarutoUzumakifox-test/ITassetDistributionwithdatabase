import { z } from 'zod';

export const certificateSchema = z.object({
  fullName: z.string().trim().min(1, 'Full Name is required'),
  designation: z.string().trim().min(1, 'Designation is required'),
  department: z.string().trim().min(1, 'Department is required'),
  phoneNumber: z
    .string()
    .trim()
    .min(1, 'Phone Number is required')
    .regex(/^\+?[0-9\s-]{10,15}$/, 'Enter a valid phone number'),
  email: z
    .string()
    .trim()
    .min(1, 'Email ID is required')
    .email('Enter a valid email address'),
  assetId: z.string().trim().min(1, 'Asset selection is required'),
});
