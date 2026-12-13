import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import { getAuth } from '../helpers/getAuth.js';
import { createSlug } from '../helpers/slugify.js';
import { toPublicId } from '../helpers/publicID.js';
import sendResponse from '../helpers/sendResponse.js';
import { Prisma } from '../generated/prisma/client.js';
import { omitUndefined } from '../helpers/omitUndefined.js';
import type { NextFunction, Request, Response } from 'express';
import { sendNotificationToAllUsers } from '../services/notification.service.js';
import { deleteCloudinaryImage } from '../helpers/cloudinary/deleteCloudinaryImage.js';
import {
  createCampaignSchema,
  updateCampaignSchema,
} from '../validations/campaign.validator.js';
import { ROOMS, SOCKET_EVENTS } from '../constant/index.js';
import { getIO } from '../socket/index.js';

/*-----------------------------------------*
 * create campaign
 *-----------------------------------------*/
export const adminCreateCampaign = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = getAuth(res);
    const { title, content, image, isFeatured } = createCampaignSchema.parse(
      req.body,
    );

    const campaign = await prisma.campaign.create({
      data: {
        authorId: userId,
        title: title,
        slug: createSlug(title),
        content: content,
        image: image ?? Prisma.DbNull,
        isFeatured: isFeatured ?? false,
      },
      select: {
        id: true,
        authorId: true,
        title: true,
        slug: true,
        content: true,
        image: true,
        isFeatured: true,
        createdAt: true,
      },
    });

    getIO()
      .to(ROOMS.campaigns)
      .to(ROOMS.admins)
      .to(ROOMS.moderators)
      .emit(SOCKET_EVENTS.campaign.created, { campaignId: campaign.id });

    void sendNotificationToAllUsers(userId, {
      type: 'new_campaign',
      title: 'New campaign',
      body: campaign.title,
      data: { campaignId: campaign.id },
    });

    return sendResponse(res, 201, true, 'Campaign created successfully', {
      campaign,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * update campaign (slug stays the same)
 *-----------------------------------------*/
export const adminUpdateCampaign = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);
    const { image, ...fields } = updateCampaignSchema.parse(req.body);

    const existing = await prisma.campaign.findUnique({
      where: { id },
      select: { id: true, image: true },
    });
    if (!existing) throw new ApiError(404, 'Campaign not found');

    const campaign = await prisma.campaign.update({
      where: { id },
      data: omitUndefined({
        ...fields,
        image: image === null ? Prisma.DbNull : image,
      }),
    });

    if (image !== undefined) {
      const oldId = toPublicId(existing.image);
      if (oldId && oldId !== image?.public_id) {
        await deleteCloudinaryImage(oldId);
      }
    }

    getIO()
      .to(ROOMS.campaigns)
      .to(ROOMS.admins)
      .to(ROOMS.moderators)
      .to(ROOMS.campaign(id))
      .emit(SOCKET_EVENTS.campaign.updated, { campaignId: id });

    return sendResponse(res, 200, true, 'Campaign updated successfully', {
      campaign,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * delete campaign
 *-----------------------------------------*/
export const adminDeleteCampaign = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);

    const existing = await prisma.campaign.findUnique({
      where: { id },
      select: { id: true, image: true },
    });
    if (!existing) throw new ApiError(404, 'Campaign not found');

    await prisma.campaign.delete({ where: { id } });

    const publicId = toPublicId(existing.image);
    if (publicId) await deleteCloudinaryImage(publicId);

    getIO()
      .to(ROOMS.campaigns)
      .to(ROOMS.admins)
      .to(ROOMS.moderators)
      .to(ROOMS.campaign(id))
      .emit(SOCKET_EVENTS.campaign.deleted, { campaignId: id });

    return sendResponse(res, 200, true, 'Campaign deleted successfully');
  } catch (err) {
    next(err);
  }
};
