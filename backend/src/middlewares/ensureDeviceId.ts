import type { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { COOKIE_NAMES } from '../constant/index.js';

export function ensureDeviceId(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  let deviceId = req.cookies[COOKIE_NAMES.DEVICEID];

  if (!deviceId) {
    deviceId = randomUUID();
    res.cookie(COOKIE_NAMES.DEVICEID, deviceId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 365 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }

  res.locals.deviceId = deviceId;
  next();
}
