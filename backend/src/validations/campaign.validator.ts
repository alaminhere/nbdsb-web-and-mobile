import { z } from 'zod';
import {
  cuidSchema,
  imageAssetSchema,
  paginationSchema,
} from './common.validator.js';

export const campaignsQuerySchema = paginationSchema.extend({
  search: z.string().trim().optional(),
  completed: z
    .enum(['true', 'false'])
    .transform(v => v === 'true')
    .optional(),
  upcoming: z
    .enum(['true', 'false'])
    .transform(v => v === 'true')
    .optional(),
});

export const createCampaignSchema = z.object({
  title: z.string().trim().min(3, 'Title required').max(200),
  content: z.string().trim().min(10, 'Content too short'),
  image: imageAssetSchema.nullable().optional(),
  isFeatured: z.boolean().optional().default(false),
});

export const updateCampaignSchema = createCampaignSchema.partial();
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;
