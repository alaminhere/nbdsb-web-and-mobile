import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { generalLimiter } from '../middlewares/rateLimit.js';
import authRouter from './auth.routes.js';
import userRouter from './user.routes.js';
import bloodRequestRouter from './bloodRequest.routes.js';

const rootRoutes = express.Router();
rootRoutes.use(generalLimiter);

rootRoutes.use('/auth', authRouter);
rootRoutes.use('/users', userRouter);
rootRoutes.use('/blood-requests', bloodRequestRouter);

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
