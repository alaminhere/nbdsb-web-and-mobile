import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import sendResponse from '../helpers/sendResponse.js';
import { comparePassword, hashPassword } from '../helpers/password.js';
import { COOKIE_NAMES } from '../constant/index.js';
import { Prisma } from '../generated/prisma/client.js';
import {
  deleteMyAccountSchema,
  notificationSettings,
  pushTokenSchema,
  updatePasswordSchema,
  updateProfileSchema,
} from '../validations/user.validator.js';
import { deleteCloudinaryImage } from '../helpers/cloudinary/deleteCloudinaryImage.js';
import { toPublicId } from '../helpers/publicID.js';
import { clearCookieOptions } from '../helpers/cookieOptions.js';
import {
  createDonorProfileSchema,
  updateDonorProfileSchema,
} from '../validations/donor.validator.js';
import { omitUndefined } from '../helpers/omitUndefined.js';

/*-----------------------------------------*
 * helpers
 *-----------------------------------------*/
const getAuth = (res: Response) => {
  const userId = res.locals.userId;
  const sessionId = res.locals.sessionId;
  if (!userId) throw new ApiError(401, 'Unauthorized');
  if (!sessionId) throw new ApiError(401, 'Unauthorized');
  return { userId, sessionId };
};

/*-----------------------------------------*
 * get my profile
 *-----------------------------------------*/
export const getMyProfile = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);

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
    if (!user) throw new ApiError(404, 'User not found');

    return sendResponse(res, 200, true, 'Profile fetched successfully', user);
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * update my profile
 *-----------------------------------------*/
export const updateMyProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const { name, email, phone, avatar } = updateProfileSchema.parse(req.body);

    if (email) {
      const taken = await prisma.user.findFirst({
        where: { email, NOT: { id: userId } },
        select: { id: true },
      });
      if (taken) throw new ApiError(409, 'Email already in use');
    }

    // Get existing avatar
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { avatar: true },
    });

    const oldAvatar = existingUser?.avatar as {
      url: string;
      public_id: string;
    } | null;

    const data = {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(phone !== undefined && { phone }),
      ...(avatar !== undefined && {
        avatar: avatar === null ? Prisma.DbNull : avatar,
      }),
    };

    // Update database
    await prisma.user.update({
      where: { id: userId },
      data,
    });
    const publicId = toPublicId(existingUser?.avatar);
    if (publicId) {
      await deleteCloudinaryImage(publicId);
    }

    // getIO().to(`user:${userId}`).emit('profile:updated', { userId });
    //getIO().to(user:${userId}).to('donors:public').emit('donor:updated');

    return sendResponse(res, 200, true, 'Profile updated successfully');
  } catch (err) {
    next(err);
  }
};
/*-----------------------------------------*
 * delete my account (password verified)
 *-----------------------------------------*/
export const deleteMyAccount = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const { password } = deleteMyAccountSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        avatar: true,
        passwordHash: true,
        donorProfile: { select: { id: true } },
      },
    });
    if (!user) throw new ApiError(404, 'User not found');

    // google only accounts have no password
    if (user.passwordHash) {
      if (!password) throw new ApiError(400, 'Password is required');
      const ok = await comparePassword(password, user.passwordHash);
      if (!ok) throw new ApiError(400, 'Incorrect password');
    }

    // collect everything we need BEFORE deleting
    const [conversations, campaigns, donations, bloodRequests] =
      await Promise.all([
        prisma.conversation.findMany({
          where: { OR: [{ userOneId: userId }, { userTwoId: userId }] },
          select: { id: true, userOneId: true, userTwoId: true },
        }),
        prisma.campaign.findMany({
          where: { authorId: userId },
          select: { id: true, image: true },
        }),
        prisma.donation.findMany({
          where: { donorId: userId },
          select: { id: true, coverImage: true },
        }),
        prisma.bloodRequest.findMany({
          where: { requesterId: userId },
          select: { id: true },
        }),
      ]);

    const publicIds = [
      toPublicId(user.avatar),
      ...campaigns.map(c => toPublicId(c.image)),
      ...donations.map(d => toPublicId(d.coverImage)),
    ].filter((id): id is string => !!id);

    const conversationIds = conversations.map(c => c.id);
    const donationIds = donations.map(d => d.id);
    const requestIds = bloodRequests.map(r => r.id);

    try {
      await prisma.$transaction([
        prisma.donationLike.deleteMany({
          where: {
            OR: [{ userId }, { donationId: { in: donationIds } }],
          },
        }),

        prisma.donation.deleteMany({ where: { donorId: userId } }),
        prisma.bloodRequest.deleteMany({ where: { requesterId: userId } }),
        prisma.message.deleteMany({
          where: {
            OR: [
              { senderId: userId },
              { conversationId: { in: conversationIds } },
            ],
          },
        }),
        prisma.conversation.deleteMany({
          where: { id: { in: conversationIds } },
        }),
        prisma.campaign.deleteMany({ where: { authorId: userId } }),
        prisma.notification.deleteMany({ where: { userId } }),
        prisma.session.deleteMany({ where: { userId } }),
        prisma.authCode.deleteMany({ where: { userId } }),
        prisma.authAccount.deleteMany({ where: { userId } }),
        prisma.donorProfile.deleteMany({ where: { userId } }),
        prisma.user.delete({ where: { id: userId } }),
      ]);
    } catch (e) {
      next(e);
    }

    // const io = getIO();
    // io.to(`user:${userId}`).emit('profile:deleted', { userId });

    // if (user.donorProfile) {
    //   io.to('donors:public').emit('donor:deleted', {
    //     donorId: user.donorProfile.id,
    //   });
    // }

    // for (const c of conversations) {
    //   const otherId = c.userOneId === userId ? c.userTwoId : c.userOneId;
    //   io.to(`user:${otherId}`)
    //     .to(`conversation:${c.id}`)
    //     .emit('conversation:deleted');
    // }

    // for (const r of bloodRequests) {
    //   io.to('blood-requests:public')
    //     .to('admins')
    //     .to('moderators')
    //     .to(`blood-request:${r.id}`)
    //     .emit('blood-request:deleted');
    // }

    // for (const d of donations) {
    //   io.to('donations:public')
    //     .to('admins')
    //     .to('moderators')
    //     .to(`donation:${d.id}`)
    //     .emit('donation:deleted');
    // }

    // for (const c of campaigns) {
    //   io.to('campaigns:public')
    //     .to('admins')
    //     .to('moderators')
    //     .to(`campaign:${c.id}`)
    //     .emit('campaign:deleted');
    // }

    // io.in(`user:${userId}`).disconnectSockets(true);
    await Promise.allSettled(publicIds.map(id => deleteCloudinaryImage(id)));

    res.clearCookie(COOKIE_NAMES.AUTH, clearCookieOptions());
    return sendResponse(res, 200, true, 'Account deleted successfully');
  } catch (err) {
    next(err);
  }
};
/*-----------------------------------------*
 * change password
 *-----------------------------------------*/
export const updateMyPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const { currentPassword, newPassword } = updatePasswordSchema.parse(
      req.body,
    );

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true },
    });
    if (!user) throw new ApiError(404, 'User not found');
    if (!user.passwordHash)
      throw new ApiError(
        400,
        'Password change is not available for this account.',
      );

    const ok = await comparePassword(currentPassword, user.passwordHash);
    if (!ok) throw new ApiError(400, 'Current password is incorrect');

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await hashPassword(newPassword) },
    });

    return sendResponse(res, 200, true, 'Password updated successfully');
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * notification settings stored per session
 *-----------------------------------------*/
export const getNotificationSettings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { sessionId } = getAuth(res);

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      select: { pushEnabled: true },
    });
    if (!session) throw new ApiError(404, 'Session not found');

    return sendResponse(
      res,
      200,
      true,
      'Notification settings fetched successfully',
      { pushEnabled: session.pushEnabled },
    );
  } catch (err) {
    next(err);
  }
};

export const updateNotificationSettings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { sessionId } = getAuth(res);
    const { pushEnabled } = notificationSettings.parse(req.body);

    const session = await prisma.session.update({
      where: { id: sessionId },
      data: { pushEnabled },
      select: { pushEnabled: true },
    });

    return sendResponse(
      res,
      200,
      true,
      'Notification settings updated successfully',
      { pushEnabled: session.pushEnabled },
    );
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * register or refresh push token for this session
 *-----------------------------------------*/
export const registerPushToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { sessionId } = getAuth(res);
    const { token } = pushTokenSchema.parse(req.body);

    await prisma.$transaction([
      prisma.session.updateMany({
        where: { pushToken: token, NOT: { id: sessionId } },
        data: { pushToken: null },
      }),
      prisma.session.update({
        where: { id: sessionId },
        data: { pushToken: token, lastActiveAt: new Date() },
      }), 
    ]);

    return sendResponse(res, 200, true, 'Push token registered');
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * list my active sessions
 *-----------------------------------------*/
export const getMySessions = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId, sessionId } = getAuth(res);

    const sessions = await prisma.session.findMany({
      where: { userId, revokedAt: null },
      orderBy: { lastActiveAt: 'desc' },
      select: {
        id: true,
        userId: true,
        deviceId: true,
        clientType: true,
        deviceName: true,
        ip: true,
        pushToken: true,
        pushEnabled: true,
        revokedAt: true,
        lastActiveAt: true,
        createdAt: true,
      },
    });

    return sendResponse(res, 200, true, 'Sessions fetched successfully', {
      sessions: sessions.map(s => ({ ...s, isCurrent: s.id === sessionId })),
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * revoke one session
 *-----------------------------------------*/
export const revokeMySession = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const id = String(req.params.id);

    const session = await prisma.session.findFirst({
      where: { id, userId, revokedAt: null },
      select: { id: true },
    });
    if (!session) throw new ApiError(404, 'Session not found');

    await prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date(), pushToken: null },
    });

    // getIO()
    //   .to(`session:${session.id}`)
    //   .emit('session:revoked', { sessionId: session.id });

    return sendResponse(res, 200, true, 'Session revoked successfully');
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * revoke all sessions except the current one
 *-----------------------------------------*/
export const revokeOtherSessions = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId, sessionId } = getAuth(res);

    const others = await prisma.session.findMany({
      where: { userId, revokedAt: null, NOT: { id: sessionId } },
      select: { id: true },
    });

    if (others.length) {
      await prisma.session.updateMany({
        where: { id: { in: others.map(s => s.id) } },
        data: { revokedAt: new Date(), pushToken: null },
      });

      //   for (const s of others) {
      //     getIO()
      //       .to(`session:${s.id}`)
      //       .emit('session:revoked', { sessionId: s.id });
      //   }
    }

    return sendResponse(
      res,
      200,
      true,
      'All other sessions revoked successfully',
    );
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * get my donor profile
 *-----------------------------------------*/
export const getMyDonorProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);

    const donor = await prisma.donorProfile.findUnique({
      where: { userId },
      select: {
        id: true,
        gender: true,
        about: true,
        bloodGroup: true,
        division: true,
        district: true,
        donationCount: true,
        lastDonationDate: true,
        isAvailable: true,
        createdAt: true,
      },
    });

    return sendResponse(
      res,
      200,
      true,
      'Donor profile retrieved successfully',
      donor,
    );
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * create my donor profile
 *-----------------------------------------*/
export const createMyDonorProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const {
      gender,
      about,
      bloodGroup,
      district,
      division,
      donationCount,
      lastDonationDate,
      isAvailable,
    } = createDonorProfileSchema.parse(req.body);

    const exists = await prisma.donorProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (exists) throw new ApiError(409, 'Donor profile already exists');

    const donor = await prisma.donorProfile.create({
      data: {
        userId,
        gender: gender ?? null,
        about: about ?? null,
        bloodGroup: bloodGroup,
        division: division ?? null,
        district: district ?? null,
        donationCount: donationCount ?? 0,
        lastDonationDate: lastDonationDate ? new Date(lastDonationDate) : null,
        isAvailable: isAvailable ?? true,
      },
    });

    // getIO()
    //   .to(`user:${userId}`)
    //   .to('donors:public')
    //   .emit('donor:created', { donorId: donor.id });

    return sendResponse(
      res,
      201,
      true,
      'Donor profile created successfully',
      donor,
    );
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * update my donor profile
 *-----------------------------------------*/
export const updateMyDonorProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const body = updateDonorProfileSchema.parse(req.body);

    const exists = await prisma.donorProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!exists)
      throw new ApiError(404, 'Donor profile not found. Create one first.');

    const donor = await prisma.donorProfile.update({
      where: { userId },
      data: omitUndefined(body),
      select: { id: true },
    });

    // getIO()
    //   .to(`user:${userId}`)
    //   .to('donors:public')
    //   .emit('donor:updated', { donorId: donor.id });

    return sendResponse(res, 200, true, 'Donor profile updated successfully');
  } catch (err) {
    next(err);
  }
};
