import type { Request, Response, NextFunction } from 'express';
import { COOKIE_NAMES } from '../constant/index.js';
import { verifyAuthToken } from '../helpers/verifyAuthToken.js';

const authentication = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const cookieToken = req.cookies?.[COOKIE_NAMES.AUTH];
    const headerToken = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    const auth = await verifyAuthToken(cookieToken || headerToken);

    res.locals.role = auth.role;
    res.locals.userId = auth.userId;
    res.locals.sessionId = auth.sessionId;

    next();
  } catch (error) {
    next(error);
  }
};

export default authentication;
