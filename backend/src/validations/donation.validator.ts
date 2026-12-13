import { z } from 'zod';
import { imageAssetSchema, paginationSchema } from './common.validator.js';

export const createDonationSchema = z.object({
  donationDate: z.iso.date({ message: 'Valid date required' }),
  units: z.coerce.number().int().min(1).max(10),
  donationCount: z.coerce.number().int().min(1),
  coverImage: imageAssetSchema.nullable().optional(),
  place: z.string().max(160).nullable().optional(),
  note: z.string().max(255).nullable().optional(),
});

export const updateDonationSchema = createDonationSchema.partial();
