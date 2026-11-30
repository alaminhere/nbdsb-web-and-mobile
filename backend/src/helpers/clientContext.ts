import type { Request, Response } from 'express';
import ApiError from './apiError.js';

const clientContext = (req: Request, res: Response) => {
  const clientType: 'web' | 'mobile' =
    req.header('x-client-type') === 'web' ? 'web' : 'mobile';

  const deviceName =
    req.header('x-device-name') ||
    (req.header('user-agent') || 'Unknown').slice(0, 80);

  const ip =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    null;

  const deviceId =
    clientType === 'web' ? res.locals.deviceId : req.header('x-device-id');
  if (!deviceId) throw new ApiError(400, 'Missing device id');

  return { clientType, deviceName, ip, deviceId };
};
export default clientContext;
