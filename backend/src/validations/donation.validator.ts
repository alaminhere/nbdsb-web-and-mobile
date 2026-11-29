import { z } from 'zod';
import {
  cuidSchema,
  imageAssetSchema,
  paginationSchema,
} from './common.validator.js';

export const donationsQuerySchema = paginationSchema;
export const donationIdParamSchema = z.object({
  id: cuidSchema,
});

export const createDonationSchema = z.object({
  donationDate: z.string().datetime({ message: 'Valid date required' }),
  units: z.coerce.number().int().min(1).max(10),
  donationCount: z.coerce.number().int().min(0),
  coverImage: imageAssetSchema.nullable().optional(),
  place: z.string().max(160).nullable().optional(),
  note: z.string().max(255).nullable().optional(),
});

export const updateDonationSchema = createDonationSchema.partial();
export const donationLikesQuerySchema = paginationSchema;

export type CreateDonationInput = z.infer<typeof createDonationSchema>;
export type UpdateDonationInput = z.infer<typeof updateDonationSchema>;
