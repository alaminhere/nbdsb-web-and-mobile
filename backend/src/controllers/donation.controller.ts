import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import { getAuth } from '../helpers/getAuth.js';
import { formatDate } from '../helpers/date.js';
import { toPublicId } from '../helpers/publicID.js';
import sendResponse from '../helpers/sendResponse.js';
import { Prisma } from '../generated/prisma/client.js';
import { ROOMS, SOCKET_EVENTS } from '../constant/index.js';
import { omitUndefined } from '../helpers/omitUndefined.js';
import type { NextFunction, Request, Response } from 'express';
import { paginationSchema } from '../validations/common.validator.js';
import { deleteCloudinaryImage } from '../helpers/cloudinary/deleteCloudinaryImage.js';
import { syncDonorProfileFromDonation } from '../helpers/syncDonorProfileFromDonations.js';
import {
  createDonationSchema,
  updateDonationSchema,
} from '../validations/donation.validator.js';
import { getIO } from '../socket/index.js';

const donationSelect = {
  id: true,
  donationDate: true,
  units: true,
  donationCount: true,
  coverImage: true,
  place: true,
  note: true,
  createdAt: true,
} satisfies Prisma.DonationSelect;

const donationWithDonorSelect = {
  ...donationSelect,
  donor: { select: { id: true, name: true, phone: true } },
} satisfies Prisma.DonationSelect;

const toDonationItem = <T extends { donationDate: Date }>(d: T) => ({
  ...d,
  donationDate: formatDate(d.donationDate),
});

/*-----------------------------------------*
 * list all donations
 *-----------------------------------------*/
export const getDonations = async (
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
        select: donationWithDonorSelect,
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
 * list my donations
 *-----------------------------------------*/
export const getMyDonations = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const { page, limit } = paginationSchema.parse(req.query);

    const where: Prisma.DonationWhereInput = { donorId: userId };

    const [totalItems, donations] = await prisma.$transaction([
      prisma.donation.count({ where }),
      prisma.donation.findMany({
        where,
        orderBy: [{ donationDate: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
        select: donationWithDonorSelect,
      }),
    ]);

    return sendResponse(res, 200, true, 'Your donations fetched successfully', {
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
 * single donation
 *-----------------------------------------*/
export const getDonationById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);

    const donation = await prisma.donation.findUnique({
      where: { id },
      select: donationWithDonorSelect,
    });
    if (!donation) throw new ApiError(404, 'Donation not found');

    return sendResponse(res, 200, true, 'Donation fetched successfully', {
      donation: toDonationItem(donation),
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * create donation
 *-----------------------------------------*/
export const createDonation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const body = createDonationSchema.parse(req.body);

    let donationCount = body.donationCount;
    if (donationCount == null) {
      const profile = await prisma.donorProfile.findUnique({
        where: { userId },
        select: { donationCount: true },
      });
      donationCount = (profile?.donationCount ?? 0) + 1;
    }

    const donation = await prisma.donation.create({
      data: {
        donorId: userId,
        donationDate: new Date(`${body.donationDate}T00:00:00.000Z`),
        units: body.units,
        donationCount: donationCount,
        coverImage: body.coverImage ?? Prisma.DbNull,
        place: body.place ?? null,
        note: body.note ?? null,
      },
      select: donationSelect,
    });

    getIO()
      .to(ROOMS.donations)
      .to(ROOMS.admins)
      .to(ROOMS.moderators)
      .to(ROOMS.user(userId))
      .emit(SOCKET_EVENTS.donation.created, { donationId: donation.id });

    void syncDonorProfileFromDonation(userId, {
      donationDate: donation.donationDate,
      donationCount: donation.donationCount,
    }).then(donorId => {
      if (donorId)
        getIO()
          .to(ROOMS.donors)
          .to(ROOMS.user(userId))
          .emit(SOCKET_EVENTS.donor.updated, { donorId });
    });

    return sendResponse(res, 201, true, 'Donation created successfully', {
      donation: toDonationItem(donation),
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * update my donation
 *-----------------------------------------*/
export const updateMyDonation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const id = String(req.params.id);
    const { coverImage, ...fields } = updateDonationSchema.parse(req.body);

    const existing = await prisma.donation.findUnique({
      where: { id },
      select: { id: true, donorId: true, coverImage: true },
    });

    if (!existing) throw new ApiError(404, 'Donation not found');
    if (existing.donorId !== userId)
      throw new ApiError(403, 'You can only update your own donation');

    const updated = await prisma.donation.update({
      where: { id },
      data: omitUndefined({
        ...fields,
        coverImage: coverImage === null ? Prisma.DbNull : coverImage,
      }),
      select: {
        id: true,
        donationDate: true,
        donationCount: true,
      },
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
      .to(ROOMS.user(userId))
      .to(ROOMS.donation(id))
      .emit(SOCKET_EVENTS.donation.updated, { donationId: id });

    void syncDonorProfileFromDonation(userId, {
      donationDate: updated.donationDate,
      donationCount: updated.donationCount,
    }).then(donorId => {
      if (donorId)
        getIO()
          .to(ROOMS.donors)
          .to(ROOMS.user(userId))
          .emit(SOCKET_EVENTS.donor.updated, { donorId });
    });

    return sendResponse(res, 200, true, 'Donation updated successfully', {
      donation: { id },
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * delete my donation
 *-----------------------------------------*/
export const deleteMyDonation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const id = String(req.params.id);

    const existing = await prisma.donation.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        donorId: true,
        coverImage: true,
      },
    });
    if (!existing) throw new ApiError(404, 'Donation not found');
    if (existing.donorId !== userId)
      throw new ApiError(403, 'You can only delete your own donation');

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
      .to(ROOMS.user(userId))
      .to(ROOMS.donation(id))
      .emit(SOCKET_EVENTS.donation.deleted, { donationId: id });

    return sendResponse(res, 200, true, 'Donation deleted successfully');
  } catch (err) {
    next(err);
  }
};
