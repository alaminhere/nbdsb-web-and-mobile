import jwt from 'jsonwebtoken';
import { prisma } from '../db/db.js';
import config from '../config/config.js';
import ApiError from '../helpers/apiError.js';
import clientContext from '../helpers/clientContext.js';
import type { NextFunction, Request, Response } from 'express';
import verifyGoogleToken from '../helpers/verifyGoogleToken.js';
import { COOKIE_NAMES, VERIFICATION } from '../constant/index.js';
import { hashPassword, comparePassword } from '../helpers/password.js';
import { sendVerificationEmail } from '../helpers/email/sendVerifiedEmail.js';
import { googleSigninSchema } from '../validations/googleSigninSchema.validation.js';

import {
  buildCookieOptions,
  clearCookieOptions,
} from '../helpers/cookieOptions.js';
import sendResponse from '../helpers/sendResponse.js';
import {
  signupSchema,
  signinSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../validations/auth.validation.js';
import { emitSessionRevoked } from '../socket/event.emitter.js';

const OTP_TTL_SECONDS = VERIFICATION.CODE_EXPIRES_SECONDS;
const OTP_TTL_MS = OTP_TTL_SECONDS * 1000;

const generateOtp = (): string =>
  Math.floor(100000 + Math.random() * 900000).toString();

/*-----------------------------------------*
 * signup saves temp user and sends otp
 *-----------------------------------------*/
export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, email, phone, password } = signupSchema.parse(req.body);
    const { clientType } = clientContext(req, res);

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists)
      throw new ApiError(409, 'Email already registered. Please sign in.');

    const otp = generateOtp();
    const otpExpiresAt = new Date(Date.now() + OTP_TTL_MS);

    const payload = {
      name,
      phone,
      password: await hashPassword(password),
      otp,
      otpExpiresAt,
    };

    await prisma.tempUser.upsert({
      where: { email },
      update: payload,
      create: { email, ...payload },
    });

    await sendVerificationEmail({ email, otp });

    const verifyToken = jwt.sign({ email, kind: 'verify' }, config.jwt.secret, {
      expiresIn: OTP_TTL_SECONDS,
    });

    if (clientType === 'web') {
      res.cookie(
        COOKIE_NAMES.VERIFY,
        verifyToken,
        buildCookieOptions(OTP_TTL_MS),
      );
      return sendResponse(res, 201, true, 'OTP sent to your email');
    }
    return sendResponse(res, 201, true, 'OTP sent to your email', {
      verifyToken,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * verify otp, create user, auto signin
 *-----------------------------------------*/
export const verifySignup = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { otp } = verifyEmailSchema.parse(req.body);
    const headerToken = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    const { clientType, deviceName, ip, deviceId } = clientContext(req, res);

    const verifyToken =
      clientType === 'web' ? req.cookies[COOKIE_NAMES.VERIFY] : headerToken;
    if (!verifyToken)
      throw new ApiError(
        401,
        'Verification session expired. Please signup again.',
      );

    const decoded = jwt.verify(verifyToken, config.jwt.secret) as {
      email: string;
      kind: string;
    };
    if (decoded.kind !== 'verify')
      throw new ApiError(401, 'Invalid verification token');

    const tempUser = await prisma.tempUser.findUnique({
      where: { email: decoded.email },
    });

    if (!tempUser)
      throw new ApiError(404, 'Signup record not found. Please signup again.');

    if (tempUser.otpExpiresAt.getTime() <= Date.now())
      throw new ApiError(401, 'OTP expired. Please signup again.');
    if (tempUser.otp !== otp) throw new ApiError(400, 'Incorrect OTP.');

    const { user, session } = await prisma.$transaction(async tx => {
      const user = await tx.user.create({
        data: {
          name: tempUser.name,
          email: tempUser.email,
          phone: tempUser.phone,
          passwordHash: tempUser.password,
        },
      });
      const session = await tx.session.create({
        data: { userId: user.id, deviceId, clientType, deviceName, ip },
      });
      await tx.tempUser.delete({ where: { email: tempUser.email } });
      return { user, session };
    });

    const expirationSeconds = config.jwt.accessExpirationSeconds;
    const authToken = jwt.sign(
      { userId: user.id, sessionId: session.id, role: user.role },
      config.jwt.secret,
      { expiresIn: expirationSeconds },
    );

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };

    if (clientType === 'web') {
      res.cookie(
        COOKIE_NAMES.AUTH,
        authToken,
        buildCookieOptions(expirationSeconds * 1000),
      );
      res.clearCookie(COOKIE_NAMES.VERIFY, clearCookieOptions());
      return sendResponse(res, 201, true, 'Email verified successfully', {
        user: safeUser,
      });
    }
    return sendResponse(res, 201, true, 'Email verified successfully', {
      user: safeUser,
      token: authToken,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * signin with email or phone
 *-----------------------------------------*/
export const signin = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { identifier, password } = signinSchema.parse(req.body);
    const { clientType, deviceName, ip, deviceId } = clientContext(req, res);

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { phone: identifier }],
      },
      include: {
        authAccounts: true,
      },
    });
    if (!user) throw new ApiError(404, 'User not found');

    if (!user.passwordHash) {
      const hasGoogleAccount = user.authAccounts.some(
        account => account.provider === 'google',
      );

      if (hasGoogleAccount) {
        throw new ApiError(
          400,
          'This account uses Google sign in. Please continue with Google.',
        );
      }
      throw new ApiError(
        400,
        'Password login is not available for this account.',
      );
    }

    const ok = await comparePassword(password, user.passwordHash!);
    if (!ok) throw new ApiError(400, 'Invalid credentials');

    if (user.status === 'suspended' || user.status === 'banned')
      throw new ApiError(403, `Account is ${user.status}`);

    const session = await prisma.session.upsert({
      where: {
        userId_deviceId: { userId: user.id, deviceId },
      },
      update: {
        lastActiveAt: new Date(),
        ip,
        deviceName,
        revokedAt: null,
      },
      create: {
        userId: user.id,
        deviceId,
        clientType,
        deviceName,
        ip,
      },
    });

    const expirationSeconds = config.jwt.accessExpirationSeconds;
    const authToken = jwt.sign(
      { userId: user.id, sessionId: session.id, role: user.role },
      config.jwt.secret,
      { expiresIn: expirationSeconds },
    );

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };

    if (clientType === 'web') {
      res.cookie(
        COOKIE_NAMES.AUTH,
        authToken,
        buildCookieOptions(expirationSeconds * 1000),
      );
      return sendResponse(res, 200, true, 'Signed in successfully', {
        user: safeUser,
      });
    }
    return sendResponse(res, 200, true, 'Signed in successfully', {
      user: safeUser,
      token: authToken,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * returns current authenticated user
 *-----------------------------------------*/
export const me = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = res.locals.userId;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatar: true,
        role: true,
        status: true,
      },
    });

    console.log(user);
    if (!user) throw new ApiError(404, 'User not found');
    return sendResponse(res, 200, true, 'User fetched', user);
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * revokes session and clears auth cookie
 *-----------------------------------------*/
export const signout = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const sessionId = res.locals.sessionId;
    if (sessionId) {
      await prisma.session.update({
        where: { id: sessionId },
        data: { revokedAt: new Date() },
      });
    }
    res.clearCookie(COOKIE_NAMES.AUTH, clearCookieOptions());

    if (sessionId) emitSessionRevoked(sessionId);

    return sendResponse(res, 200, true, 'Signed out successfully');
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * sends password reset otp to email
 *-----------------------------------------*/
export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const { clientType } = clientContext(req, res);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new ApiError(404, 'User not found');

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await prisma.authCode.deleteMany({
      where: { userId: user.id, type: 'password_reset' },
    });
    await prisma.authCode.create({
      data: { userId: user.id, type: 'password_reset', otp, expiresAt },
    });

    await sendVerificationEmail({ email, otp });

    const forgotToken = jwt.sign(
      { userId: user.id, email, kind: 'forgot' },
      config.jwt.secret,
      { expiresIn: OTP_TTL_SECONDS },
    );

    if (clientType === 'web') {
      res.cookie(
        COOKIE_NAMES.FORGOT,
        forgotToken,
        buildCookieOptions(OTP_TTL_MS),
      );
      return sendResponse(res, 200, true, 'Reset code sent to your email');
    }
    return sendResponse(res, 200, true, 'Reset code sent to your email', {
      forgotToken,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * verifies reset otp, issues reset token
 *-----------------------------------------*/
export const verifyForgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const headerToken = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    const { otp } = verifyEmailSchema.parse(req.body);
    const { clientType } = clientContext(req, res);

    const forgotToken =
      clientType === 'web' ? req.cookies[COOKIE_NAMES.FORGOT] : headerToken;
    if (!forgotToken)
      throw new ApiError(401, 'Reset session expired. Try again.');

    const decoded = jwt.verify(forgotToken, config.jwt.secret) as {
      userId: string;
      kind: string;
    };
    if (decoded.kind !== 'forgot')
      throw new ApiError(401, 'Invalid reset token');

    const authCode = await prisma.authCode.findFirst({
      where: { userId: decoded.userId, type: 'password_reset' },
    });
    if (!authCode)
      throw new ApiError(404, 'Reset code not found. Request a new one.');

    if (authCode.expiresAt.getTime() <= Date.now())
      throw new ApiError(401, 'Reset code expired. Request a new one.');

    if (authCode.otp !== otp) throw new ApiError(400, 'Incorrect reset code');
    await prisma.authCode.delete({ where: { id: authCode.id } });

    const resetToken = jwt.sign(
      { userId: decoded.userId, kind: 'reset' },
      config.jwt.secret,
      { expiresIn: 5 * 60 },
    );

    if (clientType === 'web') {
      res.cookie(
        COOKIE_NAMES.FORGOT,
        resetToken,
        buildCookieOptions(5 * 60 * 1000),
      );
      return sendResponse(
        res,
        200,
        true,
        'OTP verified. You can now reset password.',
      );
    }
    return sendResponse(
      res,
      200,
      true,
      'OTP verified. You can now reset password.',
      {
        resetToken,
      },
    );
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * resets password, revokes all sessions
 *-----------------------------------------*/
export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const headerToken = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    const { password } = resetPasswordSchema.parse(req.body);
    const { clientType } = clientContext(req, res);

    const resetToken =
      clientType === 'web' ? req.cookies[COOKIE_NAMES.FORGOT] : headerToken;
    if (!resetToken)
      throw new ApiError(401, 'Reset session expired. Try again.');

    const decoded = jwt.verify(resetToken, config.jwt.secret) as {
      userId: string;
      kind: string;
    };
    if (decoded.kind !== 'reset')
      throw new ApiError(401, 'Invalid reset token');

    const passwordHash = await hashPassword(password);

    const sessions = await prisma.session.findMany({
      where: { userId: decoded.userId, revokedAt: null },
      select: { id: true },
    });

    await prisma.$transaction(async tx => {
      await tx.user.update({
        where: { id: decoded.userId },
        data: { passwordHash },
      });
      await tx.session.updateMany({
        where: { userId: decoded.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    });

    for (const s of sessions) emitSessionRevoked(s.id);

    res.clearCookie(COOKIE_NAMES.FORGOT, clearCookieOptions());

    return sendResponse(res, 200, true, 'Password reset successfully');
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * signin with google
 *-----------------------------------------*/
export const googleSignin = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { idToken } = googleSigninSchema.parse(req.body);
    const { clientType, deviceName, ip, deviceId } = clientContext(req, res);
    const { name, email, googleId } = await verifyGoogleToken(idToken);

    let account = await prisma.authAccount.findUnique({
      where: {
        provider_providerAccountId: {
          provider: 'google',
          providerAccountId: googleId,
        },
      },
      include: { user: true },
    });

    let user = account?.user;
    if (!user) {
      const existingUser = await prisma.user.findUnique({
        where: { email: email },
      });

      if (existingUser) {
        throw new ApiError(
          409,
          'An account already exists with this email. Sign in first and link Google from account settings.',
        );
      }

      user = await prisma.$transaction(async tx => {
        const newUser = await tx.user.create({
          data: {
            name: name,
            email: email,
            passwordHash: null,
            phone: null,
          },
        });
        await tx.authAccount.create({
          data: {
            userId: newUser.id,
            provider: 'google',
            providerAccountId: googleId,
          },
        });
        return newUser;
      });
    }

    if (user.status !== 'active') {
      throw new ApiError(403, `Account is ${user.status}`);
    }

    const session = await prisma.session.upsert({
      where: {
        userId_deviceId: {
          userId: user.id,
          deviceId,
        },
      },
      update: {
        lastActiveAt: new Date(),
        ip,
        deviceName,
        clientType,
        revokedAt: null,
      },
      create: {
        userId: user.id,
        deviceId,
        ip,
        deviceName,
        clientType,
      },
    });

    const authToken = jwt.sign(
      {
        userId: user.id,
        sessionId: session.id,
        role: user.role,
      },
      config.jwt.secret,
      {
        expiresIn: config.jwt.accessExpirationSeconds,
      },
    );

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };

    if (clientType === 'web') {
      res.cookie(
        COOKIE_NAMES.AUTH,
        authToken,
        buildCookieOptions(config.jwt.accessExpirationSeconds * 1000),
      );

      return sendResponse(res, 200, true, 'Google sign in successful', {
        user: safeUser,
      });
    }

    return sendResponse(res, 200, true, 'Google sign in successful', {
      user: safeUser,
      token: authToken,
    });
  } catch (err) {
    next(err);
  }
};
