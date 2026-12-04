import { z } from 'zod';
import {
  bloodGroupSchema,
  cuidSchema,
  paginationSchema,
  requestStatusSchema,
  urgencySchema,
} from './common.validator.js';

export const bloodRequestsQuerySchema = paginationSchema.extend({
  urgency: urgencySchema.optional(),
  group: bloodGroupSchema.optional(),
  division: z.string().optional(),
  district: z.string().optional(),
});

export const bloodRequestIdParamSchema = z.object({
  id: cuidSchema,
});

export const createBloodRequestSchema = z.object({
  patientName: z.string().trim().min(2, 'Patient name is required').max(120),
  bloodGroup: bloodGroupSchema,
  unitsNeeded: z.coerce.number().int().min(1, 'At least 1 unit').max(20),
  hospitalName: z.string().trim().min(2).max(160),
  division: z.string().trim().min(1, 'Division is required').max(60),
  district: z.string().trim().min(1, 'District is required').max(60),
  contactPhone: z.string().trim().min(1, 'Phone number is required'),
  details: z.string().max(1000).nullable().optional(),
  urgency: urgencySchema.default('normal'),
  neededDate: z.iso.date().nullable().optional(),
});

export const updateBloodRequestSchema = createBloodRequestSchema.partial();

export const approveBloodRequestSchema = z.object({
  status: requestStatusSchema,
});
export const adminRequestSchema = bloodRequestsQuerySchema.extend({
  status: requestStatusSchema.optional(),
});

export const myBloodRequestsQuerySchema = paginationSchema;

export type CreateBloodRequestInput = z.infer<typeof createBloodRequestSchema>;
export type UpdateBloodRequestInput = z.infer<typeof updateBloodRequestSchema>;
