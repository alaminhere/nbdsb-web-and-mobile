import { z } from 'zod';
import {
  bloodGroupSchema,
  cuidSchema,
  genderSchema,
  imageAssetSchema,
  paginationSchema,
  userRoleSchema,
  userStatusSchema,
} from './common.validator.js';

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    email: z.string().trim().email().optional(),
    phone: z.string().trim().min(1).optional(),
    avatar: imageAssetSchema.nullable().optional(),
  })
  .strict();

export const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine(d => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const notificationSettings = z.object({
  pushEnabled: z.boolean(),
});

export const deleteMyAccountSchema = z.object({
  password: z.string().min(1, 'Password is required'),
});

// Admin
export const adminUsersQuerySchema = paginationSchema.extend({
  search: z.string().trim().optional(),
  role: userRoleSchema.optional(),
  status: userStatusSchema.optional(),
});

export const userIdParamSchema = z.object({
  id: cuidSchema,
});

export const updateUserStatusSchema = z.object({
  status: userStatusSchema,
  role: userRoleSchema,
});

export const pushTokenSchema = z.object({
  token: z
    .string({ error: 'Push token is required' })
    .trim()
    .min(1, 'Push token is required')
    .max(512, 'Invalid push token'),
});

export const donorsQuerySchema = paginationSchema.extend({
  name: z.string().optional(),
  group: bloodGroupSchema.optional(),
  division: z.string().optional(),
  district: z.string().optional(),
});

export type PushTokenInput = z.infer<typeof pushTokenSchema>;
