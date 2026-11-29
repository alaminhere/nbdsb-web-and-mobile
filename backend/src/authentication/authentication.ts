import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { COOKIE_NAMES } from '../constant/index.js';
import type { AuthPayload } from '../types/auth.types.js';
import config from '../config/config.js';
import ApiError from '../helpers/apiError.js';
import { prisma } from '../db/db.js';

const authentication = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const cookieToken = req.cookies?.[COOKIE_NAMES.AUTH];
    const headerToken = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    const authToken = cookieToken || headerToken;
    let payload: AuthPayload;

    try {
      payload = jwt.verify(authToken, config.jwt.secret) as AuthPayload;
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        throw new ApiError(401, 'Token Expired');
      } else {
        throw new ApiError(401, 'Invalid Token!');
      }
    }

    const session = await prisma.session.findUnique({
      where: {
        id: payload.sessionId,
      },
    });

    if (!session || session.revokedAt) {
      throw new ApiError(401, 'Session expired, please login again');
    }

    res.locals.role = payload.role;
    res.locals.userId = payload.userId;
    res.locals.sessionId = payload.sessionId;

    next();
  } catch (error) {
    next(error);
  }
};

export default authentication;
