import type {
  AppSocketServer,
  ServerToClientEvents,
} from '../types/socket.types.js';
import { sessionRoom, userRoom } from './room.manager.js';

let socketServer: AppSocketServer | null = null;
export function setSocketServer(io: AppSocketServer): void {
  socketServer = io;
}

export function getSocketServer(): AppSocketServer {
  if (!socketServer) throw new Error('Socket server has not been initialized');
  return socketServer;
}

type EventName = keyof ServerToClientEvents;
type EventPayload<E extends EventName> = Parameters<ServerToClientEvents[E]>[0];

/* ONE emit to many rooms. Socket.IO sends it once per socket even when that socket
 * is in several of the rooms API doc rule 4, so there are no duplicates.
 * emitToRooms(['blood-requests:public', 'admins', `user:${id}`],
 * 'blood-request:created', { requestId,....... }) */

export function emitToRooms<E extends EventName>(
  rooms: string[],
  event: E,
  payload: EventPayload<E>,
): void {
  if (rooms.length === 0) return;
  // the typed emit() cannot express a generic event name, hence the cast
  (
    getSocketServer().to(rooms) as unknown as {
      emit: (event: string, payload: unknown) => boolean;
    }
  ).emit(event, payload);
}

export function emitToUser<E extends EventName>(
  userId: string,
  event: E,
  payload: EventPayload<E>,
): void {
  emitToRooms([userRoom(userId)], event, payload);
}

/* Tells the client its session is gone, then closes that session's sockets.
 * The short delay lets the event reach the client before it is disconnected.
 * Use it wherever a controller revokes a session. */

export function emitSessionRevoked(sessionId: string): void {
  const io = getSocketServer();
  io.to(sessionRoom(sessionId)).emit('session:revoked', { sessionId });
  setTimeout(() => {
    io.in(sessionRoom(sessionId)).disconnectSockets(true);
  }, 500);
}

/**
 * Closes every socket of a user account deleted / banned
 * Same short delay as emitSessionRevoked, so an event emitted just before
 * user:deleted, profile:deleted still reaches the client.
 */
export function disconnectUser(userId: string): void {
  const io = getSocketServer();
  setTimeout(() => {
    io.in(userRoom(userId)).disconnectSockets(true);
  }, 500);
}

export function isUserOnline(userId: string): boolean {
  const room = getSocketServer().sockets.adapter.rooms.get(userRoom(userId));
  return (room?.size ?? 0) > 0;
}
