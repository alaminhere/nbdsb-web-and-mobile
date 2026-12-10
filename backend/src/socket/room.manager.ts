import type { AppSocket } from '../types/socket.types.js';
import type { RoomChannel } from './socket.schemas.js';
import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';

export const userRoom = (userId: string) => `user:${userId}`;
export const sessionRoom = (sessionId: string) => `session:${sessionId}`;
export const conversationRoom = (id: string) => `conversation:${id}`;
export const bloodRequestRoom = (id: string) => `blood-request:${id}`;
export const donationRoom = (id: string) => `donation:${id}`;
export const campaignRoom = (id: string) => `campaign:${id}`;

const PUBLIC_ROOMS = {
  donors: 'donors:public',
  'blood-requests': 'blood-requests:public',
  donations: 'donations:public',
  campaigns: 'campaigns:public',
} as const;

const isPublicChannel = (c: RoomChannel): c is keyof typeof PUBLIC_ROOMS =>
  c in PUBLIC_ROOMS;
const isStaff = (role: string) =>
  role === 'moderator' || role === 'admin' || role === 'superAdmin';

export async function getConversationPeer(
  userId: string,
  conversationId: string,
): Promise<{ peerId: string } | null> {
  const c = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      OR: [{ userOneId: userId }, { userTwoId: userId }],
    },
    select: { userOneId: true, userTwoId: true },
  });
  if (!c) return null;
  return { peerId: c.userOneId === userId ? c.userTwoId : c.userOneId };
}

export async function joinDefaultRooms(socket: AppSocket): Promise<void> {
  const { userId, sessionId, role } = socket.data;
  const rooms = [userRoom(userId), sessionRoom(sessionId)];
  if (role === 'admin' || role === 'superAdmin') rooms.push('admins');
  if (isStaff(role)) rooms.push('moderators');
  await socket.join(rooms);
}

async function detailRoom(
  socket: AppSocket,
  channel: RoomChannel,
  resourceId: string,
): Promise<string> {
  const { userId, role } = socket.data;

  switch (channel) {
    case 'conversation': {
      if (!(await getConversationPeer(userId, resourceId)))
        throw new ApiError(403, 'forbidden');
      return conversationRoom(resourceId);
    }
    case 'blood-request': {
      const r = await prisma.bloodRequest.findUnique({
        where: { id: resourceId },
        select: { requesterId: true, status: true },
      });
      if (!r) throw new ApiError(404, 'not_found');

      const visible =
        r.requesterId === userId ||
        isStaff(role) ||
        r.status === 'approved' ||
        r.status === 'completed';
      if (!visible) throw new ApiError(403, 'forbidden');
      return bloodRequestRoom(resourceId);
    }
    case 'donation': {
      const d = await prisma.donation.findUnique({
        where: { id: resourceId },
        select: { id: true },
      });
      if (!d) throw new ApiError(404, 'not_found');
      return donationRoom(resourceId);
    }
    case 'campaign': {
      const c = await prisma.campaign.findUnique({
        where: { id: resourceId },
        select: { id: true },
      });
      if (!c) throw new ApiError(404, 'not_found');
      return campaignRoom(resourceId);
    }
    default:
      throw new ApiError(400, 'unsupported_channel');
  }
}

export async function subscribeRoom(
  socket: AppSocket,
  channel: RoomChannel,
  resourceId?: string,
): Promise<string> {
  if (isPublicChannel(channel)) {
    const room = PUBLIC_ROOMS[channel];
    await socket.join(room);
    return room;
  }

  if (!resourceId) throw new ApiError(400, 'resource_id_required');
  const room = await detailRoom(socket, channel, resourceId);
  await socket.join(room);
  return room;
}

export async function unsubscribeRoom(
  socket: AppSocket,
  channel: RoomChannel,
  resourceId?: string,
): Promise<string> {
  if (isPublicChannel(channel)) {
    const room = PUBLIC_ROOMS[channel];
    await socket.leave(room);
    return room;
  }
  if (!resourceId) throw new ApiError(400, 'resource_id_required');

  const room = {
    conversation: conversationRoom,
    'blood-request': bloodRequestRoom,
    donation: donationRoom,
    campaign: campaignRoom,
  }[channel as 'conversation' | 'blood-request' | 'donation' | 'campaign'](
    resourceId,
  );
  await socket.leave(room);
  return room;
}
