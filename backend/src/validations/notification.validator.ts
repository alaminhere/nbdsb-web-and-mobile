import { z } from 'zod';
import { cuidSchema, paginationSchema } from './common.validator.js';

export const notificationsQuerySchema = paginationSchema.extend({
  unreadOnly: z
    .enum(['true', 'false'])
    .transform(v => v === 'true')
    .optional(),
});
