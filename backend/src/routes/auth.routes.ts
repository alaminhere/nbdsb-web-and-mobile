import { Router } from 'express';
import {
  forgotPassword,
  googleSignin,
  me,
  resetPassword,
  signin,
  signout,
  signup,
  verifyForgotPassword,
  verifySignup,
} from '../controllers/auth.controller.js';
import { ensureDeviceId } from '../middlewares/ensureDeviceId.js';
import authentication from '../authentication/authentication.js';
import { authLimiter, passwordLimiter } from '../middlewares/rateLimit.js';

const authRouter = Router();

authRouter.post('/signin', authLimiter, ensureDeviceId, signin);

authRouter.post('/signup', authLimiter, ensureDeviceId, signup);
authRouter.post('/verify-signup', authLimiter, ensureDeviceId, verifySignup);

authRouter.post(
  '/forgot-password',
  passwordLimiter,
  ensureDeviceId,
  forgotPassword,
);
authRouter.post(
  '/verify-forgot-password',
  passwordLimiter,
  ensureDeviceId,
  verifyForgotPassword,
);
authRouter.post(
  '/reset-password',
  passwordLimiter,
  ensureDeviceId,
  resetPassword,
);

authRouter.get('/me', authentication, me);
authRouter.post('/signout', authentication, signout);

authRouter.post('/google', authLimiter, ensureDeviceId, googleSignin);

export default authRouter;
