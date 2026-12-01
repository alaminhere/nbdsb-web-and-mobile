import { Router } from 'express';
import {
  getMyProfile,
  updateMyProfile,
  deleteMyAccount,
  updateMyPassword,
  getNotificationSettings,
  updateNotificationSettings,
  registerPushToken,
  getMySessions,
  revokeMySession,
  revokeOtherSessions,
  getMyDonorProfile,
  createMyDonorProfile,
  updateMyDonorProfile,
} from '../controllers/user.controller.js';
import authentication from '../authentication/authentication.js';

const userRouter = Router();

// profile ok =========================
userRouter.get('/me/profile', authentication, getMyProfile);
userRouter.patch('/me/profile', authentication, updateMyProfile);

// account
userRouter.delete('/me', authentication, deleteMyAccount);
userRouter.patch('/me/password', authentication, updateMyPassword);

// notification settings push token ok ===========================
userRouter.get(
  '/me/notification-settings',
  authentication,
  getNotificationSettings,
);
userRouter.patch(
  '/me/notification-settings',
  authentication,
  updateNotificationSettings,
);
userRouter.post('/me/push-token', authentication, registerPushToken);

// sessions
userRouter.get('/me/sessions', authentication, getMySessions);
userRouter.delete('/me/sessions/:id', authentication, revokeMySession);
userRouter.delete('/me/sessions', authentication, revokeOtherSessions);

// donor profile
userRouter.get('/me/donor-profile', authentication, getMyDonorProfile);
userRouter.post('/me/donor-profile', authentication, createMyDonorProfile);
userRouter.patch('/me/donor-profile', authentication, updateMyDonorProfile);

export default userRouter;  
