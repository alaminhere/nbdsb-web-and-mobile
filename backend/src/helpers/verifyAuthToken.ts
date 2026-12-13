import jwt from 'jsonwebtoken';
import config from '../config/config.js';
import ApiError from './apiError.js';
import { prisma } from '../db/db.js';
import type { AuthPayload } from '../types/auth.types.js';

export async function verifyAuthToken(token: string | undefined) {
  if (!token) throw new ApiError(401, 'Unauthorized');

  let payload: AuthPayload;
  try {
    payload = jwt.verify(token, config.jwt.secret) as AuthPayload;
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError)
      throw new ApiError(401, 'Token Expired');
    throw new ApiError(401, 'Invalid Token');
  }

  if (!payload?.userId || !payload?.sessionId)
    throw new ApiError(401, 'Invalid Token Payload');

  const session = await prisma.session.findUnique({
    where: { id: payload.sessionId },
    select: {
      id: true,
      userId: true,
      revokedAt: true,
      user: { select: { role: true, status: true } },
    },
  });

  if (
    !session ||
    session.revokedAt ||
    session.userId !== payload.userId ||
    session.user.status !== 'active'
  )
    throw new ApiError(401, 'Session expired, please login again');

  return {
    userId: session.userId,
    sessionId: session.id,
    role: session.user.role,
  };
}
