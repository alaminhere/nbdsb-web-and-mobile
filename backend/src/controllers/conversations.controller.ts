import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import { getAuth } from '../helpers/getAuth.js';
import sendResponse from '../helpers/sendResponse.js';
import { Prisma } from '../generated/prisma/client.js';
import { ROOMS, SOCKET_EVENTS } from '../constant/index.js';
import type { NextFunction, Request, Response } from 'express';
import {
  createConversationSchema,
  messagesQuerySchema,
} from '../validations/conversation.validator.js';
import { getIO } from '../socket/index.js';

const userBrief = {
  id: true,
  name: true,
  email: true,
  phone: true,
  avatar: true,
} satisfies Prisma.UserSelect;

const conversationSelect = {
  id: true,
  userOneId: true,
  userTwoId: true,
  userOneLastReadAt: true,
  userTwoLastReadAt: true,
  lastMessage: true,
  lastMessageAt: true,
  createdAt: true,
  userOne: { select: userBrief },
  userTwo: { select: userBrief },
} satisfies Prisma.ConversationSelect;

type ConversationRow = Prisma.ConversationGetPayload<{
  select: typeof conversationSelect;
}>;

const unreadCountQuery = (c: ConversationRow, me: string) =>
  prisma.message.count({
    where: {
      conversationId: c.id,
      senderId: { not: me },
      createdAt: {
        gt: c.userOneId === me ? c.userOneLastReadAt : c.userTwoLastReadAt,
      },
    },
  });

const toConversationItem = (
  c: ConversationRow,
  me: string,
  unreadCount: number,
) => ({
  id: c.id,
  otherUser: c.userOneId === me ? c.userTwo : c.userOne,
  lastMessageAt: c.lastMessage ? c.lastMessageAt : null,
  lastMessage: c.lastMessage,
  unreadCount,
  createdAt: c.createdAt,
});

const getMemberConversation = async (id: string, me: string) => {
  const c = await prisma.conversation.findUnique({
    where: { id },
    select: { id: true, userOneId: true, userTwoId: true },
  });
  if (!c || (c.userOneId !== me && c.userTwoId !== me))
    throw new ApiError(404, 'Conversation not found');
  return c;
};

/*-----------------------------------------*
 * list my conversations
 *-----------------------------------------*/
export const getConversations = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId: me } = getAuth(res);

    const rows = await prisma.conversation.findMany({
      where: { OR: [{ userOneId: me }, { userTwoId: me }] },
      orderBy: { lastMessageAt: 'desc' },
      select: conversationSelect,
    });

    const counts = rows.length
      ? await prisma.$transaction(rows.map(c => unreadCountQuery(c, me)))
      : [];

    const conversations = rows.map((c, i) =>
      toConversationItem(c, me, counts[i] ?? 0),
    );

    return sendResponse(res, 200, true, 'Conversations fetched successfully', {
      conversations,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * start a conversation
 *-----------------------------------------*/
export const createConversation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId: me } = getAuth(res);
    const { userId: otherId } = createConversationSchema.parse(req.body);

    if (otherId === me)
      throw new ApiError(400, 'Cannot start a conversation with yourself');

    const other = await prisma.user.findFirst({
      where: { id: otherId },
      select: { id: true },
    });
    if (!other) throw new ApiError(404, 'User not found');
    const [userOneId, userTwoId] = [me, otherId].sort() as [string, string];

    const find = () =>
      prisma.conversation.findUnique({
        where: { userOneId_userTwoId: { userOneId, userTwoId } },
        select: conversationSelect,
      });

    let conversation = await find();
    let created = false;

    if (!conversation) {
      try {
        conversation = await prisma.conversation.create({
          data: { userOneId, userTwoId },
          select: conversationSelect,
        });
        created = true;
      } catch (e) {
        if (
          e instanceof Prisma.PrismaClientKnownRequestError &&
          e.code === 'P2002'
        ) {
          conversation = await find();
        } else {
          throw e;
        }
      }
    }
    if (!conversation) throw new ApiError(500, 'Could not create conversation');

    const unread = created ? 0 : await unreadCountQuery(conversation, me);
    const item = toConversationItem(conversation, me, unread);

    if (!created)
      return sendResponse(res, 200, true, 'Conversation exists', {
        conversation: item,
      });

    getIO()
      .to(ROOMS.user(me))
      .to(ROOMS.user(otherId))
      .emit(SOCKET_EVENTS.conversation.created, {
        conversationId: conversation.id,
      });

    return sendResponse(res, 201, true, 'Conversation created successfully', {
      conversation: item,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * messages of a conversation
 *-----------------------------------------*/
export const getMessages = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId: me } = getAuth(res);
    const id = String(req.params.id);
    const { limit, cursor } = messagesQuerySchema.parse(req.query);

    await getMemberConversation(id, me);
    const rows = await prisma.message.findMany({
      where: { conversationId: id },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
      select: {
        id: true,
        conversationId: true,
        senderId: true,
        content: true,
        createdAt: true,
        sender: { select: { id: true, name: true } },
      },
    });

    const hasMore = rows.length > limit;
    const page = hasMore ? rows.slice(0, limit) : rows;

    const messages = page.map(m => ({
      ...m,
      clientId: m.id,
      status: 'sent' as const,
    }));

    return sendResponse(res, 200, true, 'Messages fetched successfully', {
      messages,
      nextCursor: hasMore ? (page.at(-1)?.id ?? null) : null,
      hasMore,
    });
  } catch (err) {
    next(err);
  }
};

/*-----------------------------------------*
 * delete a conversation
 *-----------------------------------------*/
export const deleteConversation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId: me } = getAuth(res);
    const id = String(req.params.id);

    const conversation = await getMemberConversation(id, me);
    await prisma.$transaction([
      prisma.message.deleteMany({ where: { conversationId: id } }),
      prisma.conversation.delete({ where: { id } }),
    ]);

    getIO()
      .to(ROOMS.user(conversation.userOneId))
      .to(ROOMS.user(conversation.userTwoId))
      .to(ROOMS.conversation(id))
      .emit(SOCKET_EVENTS.conversation.deleted, { conversationId: id });

    return sendResponse(res, 200, true, 'Conversation deleted successfully');
  } catch (err) {
    next(err);
  }
};
