import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { generalLimiter } from '../middlewares/rateLimit.js';
import authRouter from './auth.routes.js';
import userRouter from './user.routes.js';
import bloodRequestRouter from './bloodRequest.routes.js';
import donationRouter from './donation.routes.js';
import donorRouter from './donor.routes.js';
import campaignRouter from './campaign.routes.js';
import notificationRouter from './notification.routes.js';
import adminRouter from './ admin.routes.js';
import conversationRouter from './conversation.routes.js';
import internalRoutes from './internal.routes.js';

const rootRoutes = express.Router();
rootRoutes.use(generalLimiter);

rootRoutes.use('/auth', authRouter);
rootRoutes.use('/users', userRouter);
rootRoutes.use('/blood-requests', bloodRequestRouter);
rootRoutes.use('/donations', donationRouter);
rootRoutes.use('/donors', donorRouter);
rootRoutes.use('/campaigns', campaignRouter);
rootRoutes.use('/notifications', notificationRouter);
rootRoutes.use('/admin', adminRouter);
rootRoutes.use('/conversations', conversationRouter);
rootRoutes.use('/internal', internalRoutes);
rootRoutes.get(
  '/',
  async (_req: Request, res: Response, _next: NextFunction) => {
    res.status(200).json({
      success: true,
      message: 'ok boss',
    });
  },
);

export default rootRoutes;
