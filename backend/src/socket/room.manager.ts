import type { AppSocket } from '../types/socket.types.js';
import type { RoomChannel } from './socket.schemas.js';
import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import { ROOMS } from '../constant/index.js';

const PUBLIC_ROOMS = {
  donors: ROOMS.donors,
  'blood-requests': ROOMS.bloodRequests,
  donations: ROOMS.donations,
  campaigns: ROOMS.campaigns,
} as const;

const DETAIL_ROOMS = {
  conversation: ROOMS.conversation,
  'blood-request': ROOMS.bloodRequest,
  donation: ROOMS.donation,
  campaign: ROOMS.campaign,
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
  const rooms = [ROOMS.user(userId), ROOMS.session(sessionId)];
  if (role === 'admin' || role === 'superAdmin') rooms.push(ROOMS.admins);
  if (isStaff(role)) rooms.push(ROOMS.moderators);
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
      return ROOMS.conversation(resourceId);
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
      return ROOMS.bloodRequest(resourceId);
    }
    case 'donation': {
      const d = await prisma.donation.findUnique({
        where: { id: resourceId },
        select: { id: true },
      });
      if (!d) throw new ApiError(404, 'not_found');
      return ROOMS.donation(resourceId);
    }
    case 'campaign': {
      const c = await prisma.campaign.findUnique({
        where: { id: resourceId },
        select: { id: true },
      });
      if (!c) throw new ApiError(404, 'not_found');
      return ROOMS.campaign(resourceId);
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

  const room = DETAIL_ROOMS[channel](resourceId);
  await socket.leave(room);
  return room;
}
