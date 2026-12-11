import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import sendResponse from '../helpers/sendResponse.js';
import { omitUndefined } from '../helpers/omitUndefined.js';
import type { Prisma } from '../generated/prisma/client.js';
import {
  adminRequestSchema,
  approveBloodRequestSchema,
  updateBloodRequestSchema,
} from '../validations/bloodRequest.validator.js';
import { getIO } from '../socket/socket.js';
import {
  bloodLabel,
  getDonorIdsByDivision,
  sendNotification,
} from '../services/notification.service.js';
import { NOTIFICATION_TYPE } from '../constant/index.js';

/*-----------------------------------------*
 * helpers
 *-----------------------------------------*/
const formatDate = (d: Date | null) =>
  d ? d.toISOString().slice(0, 10) : null;

const withDate = <T extends { neededDate: Date | null }>(r: T) => ({
  ...r,
  neededDate: formatDate(r.neededDate),
});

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
  status: true,
  createdAt: true,
  requester: { select: { id: true, name: true, phone: true } },
} satisfies Prisma.BloodRequestSelect;

const TRANSITIONS: Record<string, readonly string[]> = {
  pending: ['approved', 'rejected', 'cancelled'],
  approved: ['completed', 'cancelled', 'rejected'],
  rejected: ['approved'],
  completed: [],
  cancelled: [],
};

/*-----------------------------------------*
 * list ALL requests
 *-----------------------------------------*/
export const adminGetBloodRequests = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { status, urgency, district, group, page, limit } =
      adminRequestSchema.parse(req.query);

    const where: Prisma.BloodRequestWhereInput = {
      ...(status && { status }),
      ...(urgency && { urgency }),
      ...(district && { district }),
      ...(group && { bloodGroup: group }),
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
      requests: requests.map(withDate),
      totalPage: Math.ceil(totalItems / limit),
      totalItems,
      currentPage: page,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * staff edits the content of a request
 *-----------------------------------------*/
export const adminUpdateBloodRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);
    const data = updateBloodRequestSchema.parse(req.body);

    const existing = await prisma.bloodRequest.findUnique({
      where: { id },
      select: { id: true, requesterId: true },
    });
    if (!existing) throw new ApiError(404, 'Blood request not found');

    await prisma.bloodRequest.update({
      where: { id },
      data: omitUndefined(data),
      select: { id: true },
    });

    // getIO()
    //   .to('blood-requests:public')
    //   .to('admins')
    //   .to('moderators')
    //   .to(`user:${existing.requesterId}`)
    //   .to(`blood-request:${id}`)
    //   .emit('blood-request:updated', { requestId: id });

    return sendResponse(res, 200, true, 'Blood request updated successfully', {
      request: { id },
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * approve / reject / complete / cancel
 *-----------------------------------------*/
export const adminUpdateBloodRequestStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);
    const { status } = approveBloodRequestSchema.parse(req.body);

    const existing = await prisma.bloodRequest.findUnique({
      where: { id },
      select: {
        id: true,
        requesterId: true,
        status: true,
        patientName: true,
        bloodGroup: true,
        unitsNeeded: true,
        hospitalName: true,
        division: true,
        district: true,
      },
    });
    if (!existing) throw new ApiError(404, 'Blood request not found');

    if (existing.status === status)
      throw new ApiError(400, `Request is already ${status}`);

    if (!TRANSITIONS[existing.status]?.includes(status))
      throw new ApiError(
        400,
        `Cannot change status from ${existing.status} to ${status}`,
      );

    await prisma.bloodRequest.update({
      where: { id },
      data: { status },
      select: { id: true },
    });

    getIO()
      .to('blood-requests:public')
      .to('admins')
      .to('moderators')
      .to(`user:${existing.requesterId}`)
      .to(`blood-request:${id}`)
      .emit('blood-request:updated', { requestId: id });

    if (status === 'approved') {
      void sendNotification([existing.requesterId], {
        type: NOTIFICATION_TYPE.request_approved,
        title: 'Your blood request was approved',
        body: 'Donors can now see your request',
        data: { requestId: id },
      });

      void (async () => {
        const donorIds = await getDonorIdsByDivision(existing.division, [
          existing.requesterId,
        ]);
        await sendNotification(donorIds, {
          type: NOTIFICATION_TYPE.new_request,
          title: `${bloodLabel(existing.bloodGroup)} blood needed in ${existing.district ?? existing.division ?? 'your area'}`,
          body: `${existing.patientName} needs ${existing.unitsNeeded} unit(s) at ${existing.hospitalName}`,
          data: { requestId: id },
        });
      })().catch(console.error);
    }

    if (status === 'rejected')
      void sendNotification([existing.requesterId], {
        type: NOTIFICATION_TYPE.request_rejected,
        title: 'Your blood request was rejected',
        body: null,
        data: { requestId: id },
      });

    return sendResponse(
      res,
      200,
      true,
      'Blood request status updated successfully',
      {
        request: { id, status },
      },
    );
  } catch (err) {
    next(err);
  }
};
/*-----------------------------------------*
 * force delete
 *-----------------------------------------*/
export const adminDeleteBloodRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);

    const existing = await prisma.bloodRequest.findUnique({
      where: { id },
      select: { id: true, requesterId: true },
    });
    if (!existing) throw new ApiError(404, 'Blood request not found');

    await prisma.bloodRequest.delete({ where: { id } });

    // getIO()
    //   .to('blood-requests:public')
    //   .to('admins')
    //   .to('moderators')
    //   .to(`user:${existing.requesterId}`)
    //   .to(`blood-request:${id}`)
    //   .emit('blood-request:deleted', { requestId: id });

    return sendResponse(res, 200, true, 'Blood request deleted successfully');
  } catch (err) {
    next(err);
  }
};
