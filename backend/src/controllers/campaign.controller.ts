import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import sendResponse from '../helpers/sendResponse.js';
import type { Prisma } from '../generated/prisma/client.js';
import { campaignsQuerySchema } from '../validations/campaign.validator.js';

const campaignSelect = {
  id: true,
  authorId: true,
  title: true,
  slug: true,
  content: true,
  image: true,
  isFeatured: true,
  createdAt: true,
} satisfies Prisma.CampaignSelect;

/*-----------------------------------------*
 * list campaigns
 * isFeatured = true  -> upcoming
 * isFeatured = false -> completed
 *-----------------------------------------*/
export const getCampaigns = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { search, completed, upcoming, page, limit } =
      campaignsQuerySchema.parse(req.query);

    const where: Prisma.CampaignWhereInput = {
      ...(search && { title: { contains: search } }),
    };

    if (upcoming && !completed) where.isFeatured = true;
    else if (completed && !upcoming) where.isFeatured = false;

    const [totalItems, campaigns] = await prisma.$transaction([
      prisma.campaign.count({ where }),
      prisma.campaign.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: campaignSelect,
      }),
    ]);

    return sendResponse(res, 200, true, 'Campaigns fetched successfully', {
      campaigns,
      totalPage: Math.ceil(totalItems / limit),
      totalItems,
      currentPage: page,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * single campaign
 *-----------------------------------------*/
export const getCampaignById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);

    const campaign = await prisma.campaign.findUnique({
      where: { id },
      select: campaignSelect,
    });
    if (!campaign) throw new ApiError(404, 'Campaign not found');

    return sendResponse(res, 200, true, 'Campaign fetched successfully', {
      campaign,
    });
  } catch (err) {
    next(err);
  }
};
