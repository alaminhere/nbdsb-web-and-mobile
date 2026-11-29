import type { Request, Response, NextFunction } from 'express';
import { timingSafeEqual } from 'crypto';

export function cronAuth(req: Request, res: Response, next: NextFunction) {
  const provided = req.header('x-cron-secret');
  const expected = process.env.CRON_SECRET;

  if (!expected) {
    return res.status(500).json({ ok: false, error: 'cron not configured' });
  }
  if (!provided) {
    return res.status(401).json({ ok: false });
  }

  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return res.status(401).json({ ok: false });
  }
  next();
}
