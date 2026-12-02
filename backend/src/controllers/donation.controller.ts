import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import sendResponse from '../helpers/sendResponse.js';
import { getAuth } from '../helpers/getAuth.js';
import { omitUndefined } from '../helpers/omitUndefined.js';
import { Prisma } from '../generated/prisma/client.js';
import {
  createDonationSchema,
  updateDonationSchema,
} from '../validations/donation.validator.js';
import { paginationSchema } from '../validations/common.validator.js';
import { toPublicId } from '../helpers/publicID.js';
import { deleteCloudinaryImage } from '../helpers/cloudinary/deleteCloudinaryImage.js';

const formatDate = (d: Date | null) =>
  d ? d.toISOString().slice(0, 10) : null;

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

    const donation = await prisma.donation.create({
      data: {
        donorId: userId,
        donationDate: new Date(`${body.donationDate}T00:00:00.000Z`),
        units: body.units,
        donationCount: body.donationCount ?? 1,
        coverImage: body.coverImage ?? Prisma.DbNull,
        place: body.place ?? null,
        note: body.note ?? null,
      },
      select: donationSelect,
    });

    // getIO()
    //   .to('donations:public')
    //   .to('admins')
    //   .to('moderators')
    //   .to(`user:${userId}`)
    //   .emit('donation:created', { donationId: donation.id });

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

    // getIO()
    //   .to('donations:public')
    //   .to('admins')
    //   .to('moderators')
    //   .to(`user:${userId}`)
    //   .to(`donation:${id}`)
    //   .emit('donation:updated', { donationId: id });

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
      where: { id },
      select: { id: true, donorId: true, coverImage: true },
    });
    if (!existing) throw new ApiError(404, 'Donation not found');
    if (existing.donorId !== userId)
      throw new ApiError(403, 'You can only delete your own donation');

    // likes first, then the donation
    await prisma.$transaction([
      prisma.donationLike.deleteMany({ where: { donationId: id } }),
      prisma.donation.delete({ where: { id } }),
    ]);

    const publicId = toPublicId(existing.coverImage);
    if (publicId) await deleteCloudinaryImage(publicId);

    // getIO()
    //   .to('donations:public')
    //   .to('admins')
    //   .to('moderators')
    //   .to(`user:${existing.donorId}`)
    //   .to(`donation:${id}`)
    //   .emit('donation:deleted', { donationId: id });

    return sendResponse(res, 200, true, 'Donation deleted successfully');
  } catch (err) {
    next(err);
  }
};
