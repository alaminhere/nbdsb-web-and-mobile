import type { Response } from 'express';
import ApiError from './apiError.js';

export const getAuth = (res: Response) => {
  const userId = res.locals.userId as string | undefined;
  const sessionId = res.locals.sessionId as string | undefined;
  if (!userId) throw new ApiError(401, 'Unauthorized');
  if (!sessionId) throw new ApiError(401, 'Unauthorized');
  return { userId, sessionId };
};
