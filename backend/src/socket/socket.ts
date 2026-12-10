import { Server } from 'socket.io';
import type { Server as HttpServer } from 'node:http';
import { parse as parseCookie } from 'cookie-es';
import jwt from 'jsonwebtoken';
import config from '../config/config.js';
import { COOKIE_NAMES } from '../constant/index.js';
import { prisma } from '../db/db.js';
import ApiError from '../helpers/apiError.js';
import type { AppSocket, AppSocketServer } from '../types/socket.types.js';
import { joinDefaultRooms } from './room.manager.js';
import { setSocketServer } from './event.emitter.js';
import { registerMessageHandlers } from './handlers/message.handler.js';
import { registerConversationHandlers } from './handlers/conversation.handler.js';
import { registerRoomHandlers } from './handlers/room.handler.js';
import type { AuthPayload } from '../types/auth.types.js';

let ioInstance: AppSocketServer | null = null;

const allowedOrigins = (
  process.env.CLIENT_ORIGINS ?? 'http://localhost:3000,http://localhost:8081'
)
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

export function initSocket(httpServer: HttpServer): AppSocketServer {
  const io: AppSocketServer = new Server(httpServer, {
    cors: { origin: allowedOrigins, credentials: true },
    maxHttpBufferSize: 256 * 1024,
  });

  /*-----------------------------------------*
   * auth: web = `auth` cookie,
   * mobile = handshake.auth.token
   *-----------------------------------------*/
  io.use(async (socket, next) => {
    try {
      const cookies = parseCookie(socket.handshake.headers.cookie ?? '');
      const cookieToken = cookies[COOKIE_NAMES.AUTH];
      const authToken = socket.handshake.auth?.token;

      const headerToken =
        typeof authToken === 'string'
          ? authToken.replace(/^Bearer\s+/i, '')
          : undefined;

      const token = cookieToken || headerToken;
      if (!token) throw new ApiError(401, 'Unauthorized');

      let payload: AuthPayload;
      try {
        payload = jwt.verify(token, config.jwt.secret) as AuthPayload;
      } catch (err) {
        if (err instanceof jwt.TokenExpiredError) {
          throw new ApiError(401, 'Token Expired');
        }
        throw new ApiError(401, 'Invalid Token');
      }

      if (!payload?.userId || !payload?.sessionId) {
        throw new ApiError(401, 'Invalid Token Payload');
      }

      const session = await prisma.session.findUnique({
        where: { id: payload.sessionId },
        select: {
          id: true,
          userId: true,
          revokedAt: true,
          user: {
            select: {
              id: true,
              role: true,
              status: true,
            },
          },
        },
      });

      if (
        !session ||
        session.revokedAt ||
        session.userId !== payload.userId ||
        session.user.status !== 'active'
      ) {
        throw new ApiError(401, 'Session expired, please login again');
      }

      socket.data.userId = session.userId;
      socket.data.sessionId = session.id;
      socket.data.role = session.user.role;

      next();
    } catch (err) {
      next(
        new Error(
          err instanceof ApiError ? err.message : 'Authentication failed',
        ),
      );
    }
  });

  io.on('connection', socket => {
    const appSocket = socket as AppSocket;

    joinDefaultRooms(appSocket)
      .then(() => {
        registerMessageHandlers(appSocket);
        registerConversationHandlers(appSocket);
        registerRoomHandlers(appSocket);
      })
      .catch(() => appSocket.disconnect(true));
  });

  ioInstance = io;
  setSocketServer(io);
  return io;
}

export function getIO(): AppSocketServer {
  if (!ioInstance) throw new Error('Socket.io has not been initialized');
  return ioInstance;
}
