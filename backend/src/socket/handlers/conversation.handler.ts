import { prisma } from '../../db/db.js';
import { ROOMS } from '../../constant/index.js';
import { createLimiter } from './rateLimiter.js';
import { emitToRooms } from '../event.emitter.js';
import { conversationIdSchema } from '../socket.schemas.js';
import { getConversationPeer } from '../room.manager.js';
import type { AppSocket } from '../../types/socket.types.js';

export function registerConversationHandlers(socket: AppSocket): void {
  /*-----------------------------------------*
   * conversation:read > clears MY unread count
   *-----------------------------------------*/
  socket.on('conversation:read', async (raw, ack) => {
    try {
      const parsed = conversationIdSchema.safeParse(raw);
      if (!parsed.success)
        return ack?.({ ok: false, error: 'invalid_payload' });
      const { conversationId } = parsed.data;

      const userId = socket.data.userId;
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          OR: [{ userOneId: userId }, { userTwoId: userId }],
        },
        select: { userOneId: true, userTwoId: true },
      });
      if (!conversation)
        return ack?.({
          ok: false,
          error: 'conversation_not_found_or_forbidden',
        });

      const isUserOne = conversation.userOneId === userId;
      const readAt = new Date();

      await prisma.conversation.update({
        where: { id: conversationId },
        data: isUserOne
          ? { userOneLastReadAt: readAt }
          : { userTwoLastReadAt: readAt },
      });

      const peerId = isUserOne
        ? conversation.userTwoId
        : conversation.userOneId;

      // the other user sees "read", and my other devices clear their badge.
      // (both user rooms already cover anyone sitting in the conversation room)
      emitToRooms(
        [ROOMS.user(peerId), ROOMS.user(userId)],
        'conversation:read',
        {
          conversationId,
          userId,
          readAt: readAt.toISOString(),
        },
      );

      ack?.({ ok: true });
    } catch {
      ack?.({ ok: false, error: 'conversation_read_failed' });
    }
  });

  /*-----------------------------------------*
   * typing indicators
   *-----------------------------------------*/
  const allowTyping = createLimiter(20, 5_000);

  const handleTyping = async (
    raw: unknown,
    event: 'typing:start' | 'typing:stop',
  ) => {
    if (!allowTyping()) return;
    const parsed = conversationIdSchema.safeParse(raw);
    if (!parsed.success) return;

    const { conversationId } = parsed.data;
    const userId = socket.data.userId;

    const peer = await getConversationPeer(userId, conversationId); // 1 query
    if (!peer) return;

    emitToRooms([ROOMS.user(peer.peerId)], event, { conversationId, userId });
  };

  socket.on('typing:start', raw => {
    void handleTyping(raw, 'typing:start').catch(() => undefined);
  });
  socket.on('typing:stop', raw => {
    void handleTyping(raw, 'typing:stop').catch(() => undefined);
  });
}
