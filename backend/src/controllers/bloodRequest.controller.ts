import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import sendResponse from '../helpers/sendResponse.js';
import { getAuth } from '../helpers/getAuth.js';
import { omitUndefined } from '../helpers/omitUndefined.js';
import type { Prisma } from '../generated/prisma/client.js'; // adjust path
import {
  bloodRequestsQuerySchema,
  createBloodRequestSchema,
  updateBloodRequestSchema,
} from '../validations/bloodRequest.validator.js';
import { paginationSchema } from '../validations/common.validator.js';
import {
  bloodLabel,
  getDonorIdsByDivision,
  getStaffIds,
  sendNotification,
} from '../services/notification.service.js';
import { getIO } from '../socket/socket.js';
import { NOTIFICATION_TYPE } from '../constant/index.js';

const formatDate = (d: Date | null) =>
  d ? d.toISOString().slice(0, 10) : null;

const listSelect = {
  id: true,
  patientName: true,
  bloodGroup: true,
  unitsNeeded: true,
  hospitalName: true,
  division: true,
  district: true,
  urgency: true,
  neededDate: true,
} satisfies Prisma.BloodRequestSelect;

const toListItem = <T extends { neededDate: Date | null }>(r: T) => ({
  ...r,
  neededDate: formatDate(r.neededDate),
});

/*-----------------------------------------*
 * public request
 *-----------------------------------------*/
export const getBloodRequests = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { urgency, group, division, district, page, limit } =
      bloodRequestsQuerySchema.parse(req.query);

    const where: Prisma.BloodRequestWhereInput = {
      status: { in: ['approved', 'completed'] },
      ...(urgency && { urgency }),
      ...(group && { bloodGroup: group }),
      ...(division && { division }),
      ...(district && { district }),
    };

    const [totalItems, requests] = await prisma.$transaction([
      prisma.bloodRequest.count({ where }),
      prisma.bloodRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: listSelect,
      }),
    ]);

    return sendResponse(res, 200, true, 'Blood requests fetched successfully', {
      requests: requests.map(toListItem),
      totalPage: Math.ceil(totalItems / limit),
      totalItems,
      currentPage: page,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * single request details
 *-----------------------------------------*/
export const getBloodRequestById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const id = String(req.params.id);
    const r = await prisma.bloodRequest.findUnique({
      where: { id },
      select: {
        ...listSelect,
        requesterId: true,
        contactPhone: true,
        details: true,
        status: true,
        createdAt: true,
        requester: {
          select: {
            id: true,
            name: true,
            avatar: true,
            phone: true,
          },
        },
      },
    });

    const isOwner = r?.requesterId === userId;
    if (!r || (!isOwner && r.status !== 'approved' && r.status !== 'completed'))
      throw new ApiError(404, 'Blood request not found');

    const { requester, requesterId, ...rest } = r;

    return sendResponse(res, 200, true, 'Blood request fetched successfully', {
      request: {
        id: rest.id,
        requester: {
          id: requester.id,
          name: requester.name,
          avatar: requester.avatar,
          phone: requester.phone,
        },
        patientName: rest.patientName,
        bloodGroup: rest.bloodGroup,
        unitsNeeded: rest.unitsNeeded,
        hospitalName: rest.hospitalName,
        division: rest.division,
        district: rest.district,
        contactPhone: rest.contactPhone,
        details: rest.details,
        urgency: rest.urgency,
        neededDate: formatDate(rest.neededDate),
        status: rest.status,
        createdAt: rest.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * create request
 *-----------------------------------------*/
export const createBloodRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const body = createBloodRequestSchema.parse(req.body);

    console.log(body);

    const request = await prisma.bloodRequest.create({
      data: {
        requesterId: userId,
        patientName: body.patientName,
        bloodGroup: body.bloodGroup,
        unitsNeeded: body.unitsNeeded,
        hospitalName: body.hospitalName,
        division: body.division,
        district: body.district,
        contactPhone: body.contactPhone,
        details: body.details ?? null,
        urgency: body.urgency,
        neededDate: body.neededDate
          ? new Date(`${body.neededDate}T00:00:00.000Z`)
          : null,
      },
      select: {
        ...listSelect,
        contactPhone: true,
        details: true,
        status: true,
      },
    });
    getIO()
      .to('admins')
      .to('moderators')
      .to(`user:${userId}`)
      .emit('blood-request:created', { requestId: request.id });

    void (async () => {
      const staffIds = await getStaffIds(userId);
      const label = bloodLabel(request.bloodGroup);

      await sendNotification(staffIds, {
        type: NOTIFICATION_TYPE.request_pending,
        title: 'New blood request pending approval',
        body: `${request.patientName} · ${label} · ${request.hospitalName}`,
        data: { requestId: request.id },
      });
    })().catch(console.error);

    return sendResponse(res, 201, true, 'Blood request created successfully', {
      request: request,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * update my request
 *-----------------------------------------*/
export const updateMyBloodRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const id = String(req.params.id);
    const data = updateBloodRequestSchema.parse(req.body);

    const existing = await prisma.bloodRequest.findUnique({
      where: { id },
      select: {
        id: true,
        requesterId: true,
        status: true,
      },
    });
    if (!existing) throw new ApiError(404, 'Blood request not found');

    if (existing.requesterId !== userId)
      throw new ApiError(403, 'You can only update your own blood request');

    if (existing.status === 'completed' || existing.status === 'cancelled')
      throw new ApiError(400, `A ${existing.status} request cannot be updated`);

    await prisma.bloodRequest.update({
      where: { id },
      data: omitUndefined(data),
      select: { id: true },
    });

    // getIO()
    //   .to('blood-requests:public')
    //   .to('admins')
    //   .to('moderators')
    //   .to(`user:${userId}`)
    //   .to(`blood-request:${id}`)
    //   .emit('blood-request:updated');

    return sendResponse(res, 200, true, 'Blood request updated successfully');
  } catch (err) {
    next(err);
  }
};
/*-----------------------------------------*
 * delete my request
 *-----------------------------------------*/
export const deleteMyBloodRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const id = String(req.params.id);

    const existing = await prisma.bloodRequest.findUnique({
      where: { id },
      select: { id: true, requesterId: true },
    });
    if (!existing) throw new ApiError(404, 'Blood request not found');
    if (existing.requesterId !== userId)
      throw new ApiError(403, 'You can only delete your own blood request');
    await prisma.bloodRequest.delete({ where: { id } });

    // getIO()
    //   .to('blood-requests:public')
    //   .to('admins')
    //   .to('moderators')
    //   .to(`user:${userId}`)
    //   .to(`blood-request:${userId}`)
    //   .emit('blood-request:deleted');

    return sendResponse(res, 200, true, 'Blood request deleted successfully');
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * list my own requests
 *-----------------------------------------*/
export const getMyBloodRequests = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const { page, limit } = paginationSchema.parse(req.query);
    const where: Prisma.BloodRequestWhereInput = { requesterId: userId };
    console.log(userId);
    const [totalItems, requests] = await prisma.$transaction([
      prisma.bloodRequest.count({ where }),
      prisma.bloodRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: { ...listSelect, status: true, createdAt: true },
      }),
    ]);

    return sendResponse(
      res,
      200,
      true,
      'Your blood requests fetched successfully',
      {
        requests: requests.map(toListItem),
        totalPage: Math.ceil(totalItems / limit),
        totalItems,
        currentPage: page,
      },
    );
  } catch (err) {
    next(err);
  }
};
