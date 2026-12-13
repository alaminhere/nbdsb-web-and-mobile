import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { cronAuth } from '../middlewares/cronAuth.js';
import { cleanupSessions } from '../services/sessionCleanup.service.js';

const internalRoutes = Router();

const handler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await cleanupSessions();
    console.log('[cleanup]', req.ip, result);
    res.json({ ok: true, ...result, at: new Date().toISOString() });
  } catch (err) {
    next(err);
  }
};

internalRoutes
  .route('/cleanup-sessions')
  .get(cronAuth, handler)
  .post(cronAuth, handler);

export default internalRoutes;
