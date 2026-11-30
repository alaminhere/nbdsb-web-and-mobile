import { z } from 'zod';

export const googleSigninSchema = z.object({
  idToken: z.string().min(1),
});
