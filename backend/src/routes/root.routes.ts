import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { generalLimiter } from '../middlewares/rateLimit.js';

const rootRoutes = express.Router();
rootRoutes.use(generalLimiter);

rootRoutes.get(
  '/',
  async (_req: Request, res: Response, _next: NextFunction) => {
    console.log('ok');

    res.status(200).json({
      success: true,
      message: 'ok boss',
    });
  },
);

export default rootRoutes;
