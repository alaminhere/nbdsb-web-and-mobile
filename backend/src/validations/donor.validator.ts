import { z } from 'zod';
import { bloodGroupSchema, genderSchema } from './common.validator.js';

export const createDonorProfileSchema = z.object({
  gender: genderSchema.nullable().optional(),
  about: z.string().max(250).nullable().optional(),
  bloodGroup: bloodGroupSchema,
  division: z.string().max(60).nullable().optional(),
  district: z.string().max(60).nullable().optional(),
  donationCount: z.number().int().min(0).optional(),
  lastDonationDate: z.coerce
    .date()
    .refine(d => d <= new Date(), 'Date cannot be in the future')
    .nullable()
    .optional(),
  isAvailable: z.boolean().optional(),
});

export const updateDonorProfileSchema = createDonorProfileSchema
  .partial()
  .refine(data => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });
