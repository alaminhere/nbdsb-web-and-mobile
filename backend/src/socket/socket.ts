import { Server } from 'socket.io';
import ApiError from '../helpers/apiError.js';
import { parse as parseCookie } from 'cookie-es';
import { COOKIE_NAMES } from '../constant/index.js';
import { joinDefaultRooms } from './room.manager.js';
import { setSocketServer } from './event.emitter.js';
import type { Server as HttpServer } from 'node:http';
import { registerRoomHandlers } from './handlers/room.handler.js';
import { registerMessageHandlers } from './handlers/message.handler.js';
import type { AppSocket, AppSocketServer } from '../types/socket.types.js';
import { registerConversationHandlers } from './handlers/conversation.handler.js';
import { verifyAuthToken } from '../helpers/verifyAuthToken.js';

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
      const authToken = socket.handshake.auth?.token;
      const headerToken =
        typeof authToken === 'string'
          ? authToken.replace(/^Bearer\s+/i, '')
          : undefined;

      const auth = await verifyAuthToken(
        cookies[COOKIE_NAMES.AUTH] || headerToken,
      );

      socket.data.userId = auth.userId;
      socket.data.sessionId = auth.sessionId;
      socket.data.role = auth.role;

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
  setSocketServer(io);
  return io;
}
