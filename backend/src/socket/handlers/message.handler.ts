import type { AppSocket } from '../../types/socket.types.js';
import { prisma } from '../../db/db.js';
import { messageSendSchema } from '../socket.schemas.js';
import { conversationRoom, userRoom } from '../room.manager.js';
import { emitToRooms, isUserOnline } from '../event.emitter.js';
import { messageSelect, toMessageDto } from './messageDto.js';
import { createLimiter } from './rateLimiter.js';
import { sendNotification } from '../../services/notification.service.js';

// Conversation.lastMessage is VARCHAR 191  in MySQL, so only a preview is stored.
// Array.from counts whole characters emoji safe, never cuts a pair in half

const LAST_MESSAGE_PREVIEW = 100;
const preview = (text: string) =>
  Array.from(text).slice(0, LAST_MESSAGE_PREVIEW).join('');
const isUniqueViolation = (e: unknown) =>
  typeof e === 'object' && e !== null && 'code' in e && e.code === 'P2002';

export function registerMessageHandlers(socket: AppSocket): void {
  const allow = createLimiter(30, 10_000);

  socket.on('message:send', async (raw, ack) => {
    try {
      if (!allow()) return ack?.({ ok: false, error: 'rate_limited' });

      const parsed = messageSendSchema.safeParse(raw);
      if (!parsed.success)
        return ack?.({ ok: false, error: 'invalid_payload' });

      const { conversationId, content, clientId } = parsed.data;
      const senderId = socket.data.userId;

      const conversation = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          OR: [{ userOneId: senderId }, { userTwoId: senderId }],
        },
        select: {
          userOneId: true,
          userTwoId: true,
        },
      });

      if (!conversation)
        return ack?.({
          ok: false,
          error: 'conversation_not_found_or_forbidden',
        });

      const duplicate = await prisma.message.findUnique({
        where: {
          senderId_clientId: { senderId, clientId },
        },
        select: messageSelect,
      });
      if (duplicate)
        return ack?.({ ok: true, message: toMessageDto(duplicate) });

      let saved;
      try {
        saved = await prisma.$transaction(async tx => {
          const created = await tx.message.create({
            data: { conversationId, senderId, content, clientId },
            select: messageSelect,
          });
          await tx.conversation.update({
            where: { id: conversationId },
            data: {
              lastMessage: preview(content),
              lastMessageAt: created.createdAt,
            },
          });
          return created;
        });
      } catch (e) {
        // the same clientId arrived twice at the same moment  > use the one that won
        if (!isUniqueViolation(e)) throw e;
        const winner = await prisma.message.findUnique({
          where: { senderId_clientId: { senderId, clientId } },
          select: messageSelect,
        });
        if (!winner) throw e;
        return ack?.({ ok: true, message: toMessageDto(winner) });
      }

      const message = toMessageDto(saved);
      emitToRooms(
        [
          userRoom(conversation.userOneId),
          userRoom(conversation.userTwoId),
          conversationRoom(conversationId),
        ],
        'message:new',
        { conversationId, message },
      );

      const recipientId =
        conversation.userOneId === senderId
          ? conversation.userTwoId
          : conversation.userOneId;

      if (!isUserOnline(recipientId))
        void sendNotification([recipientId], {
          type: 'new_message',
          title: saved.sender.name,
          body: preview(content),
          data: { conversationId, messageId: saved.id, senderId },
        });

      ack?.({ ok: true, message });
    } catch {
      ack?.({ ok: false, error: 'message_send_failed' });
    }
  });
}
