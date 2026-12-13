import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import { getAuth } from '../helpers/getAuth.js';
import sendResponse from '../helpers/sendResponse.js';
import type { Prisma } from '../generated/prisma/client.js';
import { ROOMS, SOCKET_EVENTS } from '../constant/index.js';
import type { NextFunction, Request, Response } from 'express';
import { notificationsQuerySchema } from '../validations/notification.validator.js';
import { getIO } from '../socket/index.js';

/*-----------------------------------------*
 * list my notifications
 *-----------------------------------------*/
export const getNotifications = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const { unreadOnly, page, limit } = notificationsQuerySchema.parse(
      req.query,
    );

    const where: Prisma.NotificationWhereInput = {
      userId,
      ...(unreadOnly && { isRead: false }),
    };
    const [totalItems, unreadCount, notifications] = await prisma.$transaction([
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { userId, isRead: false } }),
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          userId: true,
          title: true,
          body: true,
          isRead: true,
          createdAt: true,
          type: true,
          data: true,
        },
      }),
    ]);

    return sendResponse(res, 200, true, 'Notifications fetched successfully', {
      notifications,
      unreadCount,
      totalPage: Math.ceil(totalItems / limit),
      totalItems,
      currentPage: page,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * unread count
 *-----------------------------------------*/
export const getUnreadCount = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const count = await prisma.notification.count({
      where: { userId, isRead: false },
    });

    return sendResponse(
      res,
      200,
      true,
      'Unread notification count fetched successfully',
      { count },
    );
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * mark one as read
 *-----------------------------------------*/
export const markNotificationRead = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const id = String(req.params.id);

    const notification = await prisma.notification.findFirst({
      where: { id, userId },
      select: { id: true, isRead: true },
    });
    if (!notification) throw new ApiError(404, 'Notification not found');

    if (!notification.isRead) {
      await prisma.notification.update({
        where: { id },
        data: { isRead: true },
      });
      getIO()
        .to(ROOMS.user(userId))
        .emit(SOCKET_EVENTS.notification.read, { notificationId: id });
    }

    return sendResponse(res, 200, true, 'Notification marked as read');
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * mark all as read
 *-----------------------------------------*/
export const markAllNotificationsRead = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);

    const { count } = await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
    if (count > 0)
      getIO()
        .to(ROOMS.user(userId))
        .emit(SOCKET_EVENTS.notification.read, { notificationId: null });

    return sendResponse(res, 200, true, 'All notifications marked as read');
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * delete one
 *-----------------------------------------*/
export const deleteNotification = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const id = String(req.params.id);

    const { count } = await prisma.notification.deleteMany({
      where: { id, userId },
    });
    if (count === 0) throw new ApiError(404, 'Notification not found');

    getIO()
      .to(ROOMS.user(userId))
      .emit(SOCKET_EVENTS.notification.deleted, { notificationId: id });

    return sendResponse(res, 200, true, 'Notification deleted successfully');
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * delete all
 *-----------------------------------------*/
export const deleteAllNotifications = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);

    const { count } = await prisma.notification.deleteMany({
      where: { userId },
    });

    if (count > 0)
      getIO()
        .to(ROOMS.user(userId))
        .emit(SOCKET_EVENTS.notification.deleted, { notificationId: null });

    return sendResponse(
      res,
      200,
      true,
      'All notifications deleted successfully',
    );
  } catch (err) {
    next(err);
  }
};
