import { prisma } from '../db/db.js';
import ApiError from './apiError.js';
import { Prisma } from '../generated/prisma/client.js'; // adjust path
import { deleteCloudinaryImage } from './cloudinary/deleteCloudinaryImage.js';

const toPublicId = (v: unknown) =>
  (v as { public_id?: string } | null)?.public_id;

/*-----------------------------------------*
 * deletes a user and everything they own,
 * manually, in one transaction (no db cascade).
 * returns the ids the caller needs for socket events.
 * returns null if the user does not exist.
 *-----------------------------------------*/
export const deleteUserCascade = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      avatar: true,
      donorProfile: { select: { id: true } },
    },
  });
  if (!user) return null;

  // collect ids + images BEFORE deleting
  const [conversations, campaigns, donations, bloodRequests] =
    await Promise.all([
      prisma.conversation.findMany({
        where: { OR: [{ userOneId: userId }, { userTwoId: userId }] },
        select: { id: true, userOneId: true, userTwoId: true },
      }),
      prisma.campaign.findMany({
        where: { authorId: userId },
        select: { id: true, image: true },
      }),
      prisma.donation.findMany({
        where: { donorId: userId },
        select: { id: true, coverImage: true },
      }),
      prisma.bloodRequest.findMany({
        where: { requesterId: userId },
        select: { id: true },
      }),
    ]);

  const publicIds = [
    toPublicId(user.avatar),
    ...campaigns.map(c => toPublicId(c.image)),
    ...donations.map(d => toPublicId(d.coverImage)),
  ].filter((id): id is string => !!id);

  const conversationIds = conversations.map(c => c.id);
  const donationIds = donations.map(d => d.id);

  try {
    await prisma.$transaction([
      prisma.donationLike.deleteMany({
        where: { OR: [{ userId }, { donationId: { in: donationIds } }] },
      }),
      prisma.donation.deleteMany({ where: { donorId: userId } }),
      prisma.bloodRequest.deleteMany({ where: { requesterId: userId } }),
      prisma.message.deleteMany({
        where: {
          OR: [
            { senderId: userId },
            { conversationId: { in: conversationIds } },
          ],
        },
      }),
      prisma.conversation.deleteMany({
        where: { id: { in: conversationIds } },
      }),
      prisma.campaign.deleteMany({ where: { authorId: userId } }),
      prisma.notification.deleteMany({ where: { userId } }),
      prisma.session.deleteMany({ where: { userId } }),
      prisma.authCode.deleteMany({ where: { userId } }),
      prisma.authAccount.deleteMany({ where: { userId } }),
      prisma.donorProfile.deleteMany({ where: { userId } }),
      prisma.user.delete({ where: { id: userId } }),
    ]);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2003')
      throw new ApiError(
        409,
        'Account cannot be deleted because it still has linked data.',
      );
    throw e;
  }

  await Promise.allSettled(publicIds.map(id => deleteCloudinaryImage(id)));

  return {
    donorProfileId: user.donorProfile?.id ?? null,
    conversations,
    donationIds,
    campaignIds: campaigns.map(c => c.id),
    bloodRequestIds: bloodRequests.map(r => r.id),
  };
};
