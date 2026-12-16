import { z } from 'zod';

export const cuidSchema = z.string().min(1, 'ID is required');

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

export const bloodGroupSchema = z
  .string()
  .transform(value => value.toUpperCase())
  .pipe(
    z.enum([
      'A_POS',
      'A_NEG',
      'B_POS',
      'B_NEG',
      'O_POS',
      'O_NEG',
      'AB_POS',
      'AB_NEG',
    ]),
  );

export const genderSchema = z.enum(['male', 'female', 'other']);
export const urgencySchema = z.enum(['normal', 'urgent', 'critical']);

export const requestStatusSchema = z.enum([
  'pending',
  'approved',
  'rejected',
  'completed',
  'cancelled',
]);

export const userRoleSchema = z.enum([
  'user',
  'moderator',
  'admin',
  'superAdmin',
]);

export const userStatusSchema = z.enum(['active', 'suspended', 'banned']);
export const imageAssetSchema = z.object({
  url: z.string().url('Invalid image URL'),
  public_id: z.string().min(1, 'public_id is required'),
});
