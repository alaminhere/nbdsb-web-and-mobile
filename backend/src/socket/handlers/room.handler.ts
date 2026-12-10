import type { AppSocket } from '../../types/socket.types.js';
import { roomSchema } from '../socket.schemas.js';
import { subscribeRoom, unsubscribeRoom } from '../room.manager.js';

const errorCode = (e: unknown, fallback: string) =>
  e instanceof Error ? e.message : fallback;

export function registerRoomHandlers(socket: AppSocket): void {
  socket.on('room:subscribe', async (raw, ack) => {
    try {
      const parsed = roomSchema.safeParse(raw);
      if (!parsed.success)
        return ack?.({ ok: false, error: 'invalid_payload' });

      const room = await subscribeRoom(
        socket,
        parsed.data.channel,
        parsed.data.resourceId,
      );
      ack?.({ ok: true, room });
    } catch (e) {
      ack?.({ ok: false, error: errorCode(e, 'room_subscribe_failed') });
    }
  });

  socket.on('room:unsubscribe', async (raw, ack) => {
    try {
      const parsed = roomSchema.safeParse(raw);
      if (!parsed.success)
        return ack?.({ ok: false, error: 'invalid_payload' });

      const room = await unsubscribeRoom(
        socket,
        parsed.data.channel,
        parsed.data.resourceId,
      );
      ack?.({ ok: true, room });
    } catch (e) {
      ack?.({ ok: false, error: errorCode(e, 'room_unsubscribe_failed') });
    }
  });
}
