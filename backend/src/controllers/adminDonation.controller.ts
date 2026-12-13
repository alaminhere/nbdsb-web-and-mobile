import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import { formatDate } from '../helpers/date.js';
import { toPublicId } from '../helpers/publicID.js';
import sendResponse from '../helpers/sendResponse.js';
import { Prisma } from '../generated/prisma/client.js';
import { ROOMS, SOCKET_EVENTS } from '../constant/index.js';
import { omitUndefined } from '../helpers/omitUndefined.js';
import type { NextFunction, Request, Response } from 'express';
import { paginationSchema } from '../validations/common.validator.js';
import { updateDonationSchema } from '../validations/donation.validator.js';
import { deleteCloudinaryImage } from '../helpers/cloudinary/deleteCloudinaryImage.js';
import { getIO } from '../socket/index.js';

const toDonationItem = <T extends { donationDate: Date }>(d: T) => ({
  ...d,
  donationDate: formatDate(d.donationDate),
});

/*-----------------------------------------*
 * list all donations
 *-----------------------------------------*/
export const adminGetDonations = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { page, limit } = paginationSchema.parse(req.query);

    const [totalItems, donations] = await prisma.$transaction([
      prisma.donation.count(),
      prisma.donation.findMany({
        orderBy: [{ donationDate: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          donationDate: true,
          units: true,
          donationCount: true,
          coverImage: true,
          place: true,
          note: true,
          createdAt: true,
          donor: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              avatar: true,
            },
          },
        },
      }),
    ]);

    return sendResponse(res, 200, true, 'Donations fetched successfully', {
      donations: donations.map(toDonationItem),
      totalPage: Math.ceil(totalItems / limit),
      totalItems,
      currentPage: page,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * staff edits a donation
 *-----------------------------------------*/
export const adminUpdateDonation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);
    const { coverImage, ...fields } = updateDonationSchema.parse(req.body);

    const existing = await prisma.donation.findUnique({
      where: { id },
      select: { id: true, donorId: true, coverImage: true },
    });
    if (!existing) throw new ApiError(404, 'Donation not found');

    await prisma.donation.update({
      where: { id },
      data: omitUndefined({
        ...fields,
        coverImage: coverImage === null ? Prisma.DbNull : coverImage,
      }),
      select: { id: true },
    });

    if (coverImage !== undefined) {
      const oldId = toPublicId(existing.coverImage);
      if (oldId && oldId !== coverImage?.public_id) {
        await deleteCloudinaryImage(oldId);
      }
    }

    getIO()
      .to(ROOMS.donations)
      .to(ROOMS.admins)
      .to(ROOMS.moderators)
      .to(ROOMS.user(existing.donorId))
      .to(ROOMS.donation(id))
      .emit(SOCKET_EVENTS.donation.updated, { donationId: id });

    return sendResponse(res, 200, true, 'Donation updated successfully', {
      donation: { id },
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * force delete
 *-----------------------------------------*/
export const adminDeleteDonation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);

    const existing = await prisma.donation.findUnique({
      where: { id },
      select: { id: true, donorId: true, coverImage: true },
    });
    if (!existing) throw new ApiError(404, 'Donation not found');

    await prisma.$transaction([
      prisma.donationLike.deleteMany({ where: { donationId: id } }),
      prisma.donation.delete({ where: { id } }),
    ]);

    const publicId = toPublicId(existing.coverImage);
    if (publicId) await deleteCloudinaryImage(publicId);

    getIO()
      .to(ROOMS.donations)
      .to(ROOMS.admins)
      .to(ROOMS.moderators)
      .to(ROOMS.user(existing.donorId))
      .to(ROOMS.donation(id))
      .emit(SOCKET_EVENTS.donation.deleted, { donationId: id });

    return sendResponse(res, 200, true, 'Donation deleted successfully');
  } catch (err) {
    next(err);
  }
};
