import { z } from 'zod';
import { cuidSchema } from './common.validator.js';

export const createConversationSchema = z.object({
  userId: cuidSchema,
});

export const messagesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional().default(30),
  cursor: z.string().optional(),
});

export type CreateConversationInput = z.infer<typeof createConversationSchema>;
export type MessagesQueryInput = z.infer<typeof messagesQuerySchema>;
