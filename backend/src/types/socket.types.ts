import type { Server, Socket } from 'socket.io';
import type { UserRole } from '../generated/prisma/client.js'; // adjust path

export interface SocketData {
  userId: string;
  sessionId: string;
  role: UserRole;
}

export interface MessageDto {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  clientId: string;
  sender: { id: string; name: string };
  status: 'sent';
}

export type Ack<T extends object = object> = (
  result: ({ ok: true } & T) | { ok: false; error: string },
) => void;

/*   client -> server  */
export interface ClientToServerEvents {
  'message:send': (
    payload: unknown,
    ack?: Ack<{ message: MessageDto }>,
  ) => void;
  'room:subscribe': (payload: unknown, ack?: Ack<{ room: string }>) => void;
  'room:unsubscribe': (payload: unknown, ack?: Ack<{ room: string }>) => void;
  'conversation:read': (payload: unknown, ack?: Ack) => void;
  'typing:start': (payload: unknown) => void;
  'typing:stop': (payload: unknown) => void;
}

type LifecycleEvents<Prefix extends string, Key extends string> = {
  [E in `${Prefix}:${'created' | 'updated' | 'deleted'}`]: (payload: {
    [K in Key]: string;
  }) => void;
};

export interface ServerToClientEvents
  extends
    LifecycleEvents<'donor', 'donorId'>,
    LifecycleEvents<'blood-request', 'requestId'>,
    LifecycleEvents<'donation', 'donationId'>,
    LifecycleEvents<'campaign', 'campaignId'> {
  'message:new': (payload: {
    conversationId: string;
    message: MessageDto;
  }) => void;
  'conversation:created': (payload: { conversationId: string }) => void;
  'conversation:deleted': (payload: { conversationId: string }) => void;
  'conversation:read': (payload: {
    conversationId: string;
    userId: string;
    readAt: string;
  }) => void;
  'typing:start': (payload: { conversationId: string; userId: string }) => void;
  'typing:stop': (payload: { conversationId: string; userId: string }) => void;
  'notification:new': (payload: unknown) => void;
  'session:revoked': (payload: { sessionId: string }) => void;
  'profile:updated': (payload: { userId: string }) => void;
  'profile:deleted': (payload: { userId: string }) => void;
  'user:updated': (payload: { userId: string }) => void;
  'user:deleted': (payload: { userId: string }) => void;
  'notification:read': (payload: { notificationId: string | null }) => void;
  'notification:deleted': (payload: { notificationId: string | null }) => void;
}

export type AppSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  never,
  SocketData
>;
export type AppSocketServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  never,
  SocketData
>;
