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

const authRouter = Router();

authRouter.post('/signin', ensureDeviceId, signin);

authRouter.post('/signup', ensureDeviceId, signup);
authRouter.post('/verify-signup', ensureDeviceId, verifySignup);

authRouter.post('/forgot-password', ensureDeviceId, forgotPassword);
authRouter.post(
  '/verify-forgot-password',
  ensureDeviceId,
  verifyForgotPassword,
);
authRouter.post('/reset-password', ensureDeviceId, resetPassword);

authRouter.get('/me', authentication, me);
authRouter.post('/signout', authentication, signout);

authRouter.post('/google', ensureDeviceId, googleSignin);

export default authRouter;
