import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import sendResponse from '../helpers/sendResponse.js';
import { getAuth } from '../helpers/getAuth.js';
import { omitUndefined } from '../helpers/omitUndefined.js';
import type { Prisma } from '../generated/prisma/client.js';
import {
  adminUsersQuerySchema,
  updateUserStatusSchema,
} from '../validations/user.validator.js';
import { deleteUserCascade } from '../helpers/deleteUserCascade.js';
// import { getIO, emitSessionRevoked, disconnectUser } from '../socket/index.js';

/*-----------------------------------------*
 * helpers
 *-----------------------------------------*/
const RANK = { user: 0, moderator: 1, admin: 2, superAdmin: 3 } as const;

const userListSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  avatar: true,
  role: true,
  status: true,
} satisfies Prisma.UserSelect;

const getActor = async (userId: string) => {
  const actor = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });
  if (!actor) throw new ApiError(401, 'Unauthorized');
  return actor;
};

/*-----------------------------------------*
 * list users
 *-----------------------------------------*/
export const adminGetUsers = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { search, role, status, page, limit } = adminUsersQuerySchema.parse(
      req.query,
    );

    const where: Prisma.UserWhereInput = {
      ...(role && { role }),
      ...(status && { status }),
      ...(search && {
        OR: [
          { name: { contains: search } },
          { email: { contains: search } },
          { phone: { contains: search } },
        ],
      }),
    };

    const [totalItems, users] = await prisma.$transaction([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { id: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: userListSelect,
      }),
    ]);

    return sendResponse(res, 200, true, 'Users fetched successfully', {
      users,
      totalPage: Math.ceil(totalItems / limit),
      totalItems,
      currentPage: page,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * user details
 *-----------------------------------------*/
export const adminGetUserById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        ...userListSelect,
        donorProfile: {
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
        },
      },
    });
    if (!user) throw new ApiError(404, 'User not found');
    const { donorProfile, ...rest } = user;
    return sendResponse(res, 200, true, 'User fetched successfully', {
      user: { ...rest, ...donorProfile },
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * update status / role
 *-----------------------------------------*/
export const adminUpdateUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId: actorId } = getAuth(res);
    const id = String(req.params.id);
    const { status, role } = updateUserStatusSchema.parse(req.body);

    if (id === actorId)
      throw new ApiError(400, 'You cannot change your own role or status');

    const [actor, target] = await Promise.all([
      getActor(actorId),
      prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          role: true,
          status: true,
          donorProfile: { select: { id: true } },
        },
      }),
    ]);
    if (!target) throw new ApiError(404, 'User not found');

    if (RANK[actor.role] <= RANK[target.role])
      throw new ApiError(
        403,
        'You cannot modify a user with an equal or higher role',
      );

    if (
      role !== undefined &&
      actor.role !== 'admin' &&
      actor.role !== 'superAdmin'
    ) {
      throw new ApiError(403, 'Only admins and super admins can change roles');
    }

    const statusChanged = status !== undefined && status !== target.status;
    const roleChanged = role !== undefined && role !== target.role;

    const mustRevokeSessions =
      (statusChanged && status !== 'active') || roleChanged;

    const { user, revokedSessions } = await prisma.$transaction(async tx => {
      const user = await tx.user.update({
        where: { id },
        data: omitUndefined({ status, role }),
        select: userListSelect,
      });

      let revokedSessions: { id: string }[] = [];
      if (mustRevokeSessions) {
        revokedSessions = await tx.session.findMany({
          where: { userId: id, revokedAt: null },
          select: { id: true },
        });
        await tx.session.updateMany({
          where: { userId: id, revokedAt: null },
          data: { revokedAt: new Date(), pushToken: null },
        });
      }
      return { user, revokedSessions };
    });

    // const io = getIO();
    // io.to(`user:${id}`).emit('user:updated', { userId: id });

    // for (const s of revokedSessions) emitSessionRevoked(s.id);

    // if (target.donorProfile && statusChanged) {
    //   if (status !== 'active')
    //     io.to('donors:public').emit('donor:deleted', {
    //       donorId: target.donorProfile.id,
    //     });
    //   else
    //     io.to('donors:public').emit('donor:created', {
    //       donorId: target.donorProfile.id,
    //     });
    // }

    return sendResponse(res, 200, true, 'User updated successfully', { user });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * hard delete admin and super admin only
 *-----------------------------------------*/
export const adminDeleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId: actorId } = getAuth(res);
    const id = String(req.params.id);

    if (id === actorId)
      throw new ApiError(
        400,
        'Use the delete account option to remove your own account',
      );

    const actor = await getActor(actorId);
    if (actor.role !== 'admin' && actor.role !== 'superAdmin')
      throw new ApiError(403, 'Only an admin or super admin can delete users');

    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });

    if (!target) throw new ApiError(404, 'User not found');
    if (target.role === 'superAdmin')
      throw new ApiError(
        403,
        'A super admin account cannot be deleted from here',
      );
    if (RANK[actor.role] <= RANK[target.role])
      throw new ApiError(
        403,
        'You cannot delete a user with an equal or higher role',
      );
    // getIO().to(`user:${id}`).emit('user:deleted', { userId: id });

    const result = await deleteUserCascade(id);
    if (!result) throw new ApiError(404, 'User not found');

    // const io = getIO();

    // io.to(`user:${id}`).emit('user:deleted', { userId: id });

    // if (result.donorProfileId)
    //   io.to('donors:public').emit('donor:deleted', {
    //     donorId: result.donorProfileId,
    //   });

    // for (const c of result.conversations) {
    //   io.to(`user:${c.userOneId}`)
    //     .to(`user:${c.userTwoId}`)
    //     .to(`conversation:${c.id}`)
    //     .emit('conversation:deleted', { conversationId: c.id });
    // }
    // for (const requestId of result.bloodRequestIds)
    //   io.to('blood-requests:public')
    //     .to('admins')
    //     .to('moderators')
    //     .to(`blood-request:${requestId}`)
    //     .emit('blood-request:deleted', { requestId });
    // for (const donationId of result.donationIds)
    //   io.to('donations:public')
    //     .to('admins')
    //     .to('moderators')
    //     .to(`donation:${donationId}`)
    //     .emit('donation:deleted', { donationId });
    // for (const campaignId of result.campaignIds)
    //   io.to('campaigns:public')
    //     .to('admins')
    //     .to('moderators')
    //     .to(`campaign:${campaignId}`)
    //     .emit('campaign:deleted', { campaignId });

    // disconnectUser(id);

    return sendResponse(res, 200, true, 'User deleted successfully');
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * a user's sessions  active + revoked
 *-----------------------------------------*/
export const adminGetUserSessions = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!user) throw new ApiError(404, 'User not found');
    const sessions = await prisma.session.findMany({
      where: { userId: id },
      orderBy: { lastActiveAt: 'desc' },
      select: {
        id: true,
        userId: true,
        deviceId: true,
        clientType: true,
        deviceName: true,
        ip: true,
        pushEnabled: true,
        revokedAt: true,
        lastActiveAt: true,
        createdAt: true,
      },
    });

    return sendResponse(res, 200, true, 'Sessions fetched successfully', {
      sessions,
    });
  } catch (err) {
    next(err);
  }
};
