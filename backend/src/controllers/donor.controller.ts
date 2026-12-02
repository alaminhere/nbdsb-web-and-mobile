import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import sendResponse from '../helpers/sendResponse.js';
import type { Prisma } from '../generated/prisma/client.js';
import { donorsQuerySchema } from '../validations/user.validator.js';

const formatDate = (d: Date | null) =>
  d ? d.toISOString().slice(0, 10) : null;

/*-----------------------------------------*
 * filter donors
 *-----------------------------------------*/
export const getDonors = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { group, name, division, district, page, limit } =
      donorsQuerySchema.parse(req.query);
    const where: Prisma.DonorProfileWhereInput = {
      user: { status: 'active', ...(name && { name: { contains: name } }) },
      ...(group && { bloodGroup: group }),
      ...(division && { division }),
      ...(district && { district }),
    };

    const [totalItems, rows] = await prisma.$transaction([
      prisma.donorProfile.count({ where }),
      prisma.donorProfile.findMany({
        where,
        orderBy: [{ isAvailable: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          userId: true,
          bloodGroup: true,
          division: true,
          district: true,
          isAvailable: true,
          lastDonationDate: true,
          user: { select: { name: true, phone: true, avatar: true } },
        },
      }),
    ]);

    const donors = rows.map(d => ({
      id: d.id,
      userId: d.userId,
      avatar: d.user.avatar,
      name: d.user.name,
      phone: d.user.phone,
      division: d.division,
      district: d.district,
      bloodGroup: d.bloodGroup,
      isAvailable: d.isAvailable,
      lastDonationDate: formatDate(d.lastDonationDate),
    }));

    return sendResponse(res, 200, true, 'Donors fetched successfully', {
      donors,
      totalPage: Math.ceil(totalItems / limit),
      totalItems,
      currentPage: page,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * single donor details
 *-----------------------------------------*/
export const getDonorById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);
    const donor = await prisma.donorProfile.findUnique({
      where: { id, user: { status: 'active' } },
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
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            avatar: true,
            status: true,
            role: true,
          },
        },
      },
    });
    if (!donor) throw new ApiError(404, 'Donor not found');

    return sendResponse(res, 200, true, 'Donor fetched successfully', {
      donor: {
        id: donor.id,
        userId: donor.user.id,
        name: donor.user.name,
        phone: donor.user.phone,
        gender: donor.gender,
        about: donor.about,
        bloodGroup: donor.bloodGroup,
        division: donor.division,
        district: donor.district,
        avatar: donor.user.avatar,
        lastDonationDate: formatDate(donor.lastDonationDate),
        donationCount: donor.donationCount,
        isAvailable: donor.isAvailable,
        status: donor.user.status,
        role: donor.user.role,
        createdAt: donor.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};
