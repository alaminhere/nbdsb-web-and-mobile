import { z } from 'zod';
import {
  bloodGroupSchema,
  genderSchema,
  paginationSchema,
} from './common.validator.js';

export const createDonorProfileSchema = z.object({
  gender: genderSchema.nullable().optional(),
  about: z.string().max(250).nullable().optional(),
  bloodGroup: bloodGroupSchema,
  division: z.string().max(60).nullable().optional(),
  district: z.string().max(60).nullable().optional(),
  donationCount: z.string().optional(),
  lastDonationDate: z.string().datetime().nullable().optional(),
  isAvailable: z.boolean().optional().default(true),
});

export const updateDonorProfileSchema = createDonorProfileSchema.partial();

export const donorsQuerySchema = paginationSchema.extend({
  group: bloodGroupSchema.optional(),
  name: z.string().trim().optional(),
  division: z.string().optional(),
  district: z.string().optional(),
});
