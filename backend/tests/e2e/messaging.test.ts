import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { io, type Socket } from 'socket.io-client';

import { prisma } from '../../src/db/db.js';
import config from '../../src/config/config.js';

const BASE_URL = 'http://127.0.0.1:5000/api/v1';
const SOCKET_URL = 'http://127.0.0.1:5000';

const accounts = {
  requester: 'e2e.requester@nbdsb.test',
  donor: 'e2e.donor@nbdsb.test',
  outsider: 'e2e.moderator@nbdsb.test',
};

const sockets: Socket[] = [];

async function createToken(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { sessions: true },
  });

  assert.ok(user, `Test user not found: ${email}`);

  const session = user.sessions.find(item => !item.revokedAt);
  assert.ok(session, `Active session not found: ${email}`);

  return jwt.sign(
    { userId: user.id, sessionId: session.id },
    config.jwt.secret,
    { expiresIn: '1h' },
  );
}

async function connectSocket(token: string): Promise<Socket> {
  const socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
    reconnection: false,
  });

  sockets.push(socket);

  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error('Socket connection timeout')),
      10000,
    );

    socket.once('connect', () => {
      clearTimeout(timeout);
      resolve();
    });

    socket.once('connect_error', error => {
      clearTimeout(timeout);
      reject(error);
    });
  });

  return socket;
}

async function apiRequest(
  path: string,
  token: string,
  method = 'GET',
  body?: unknown,
) {
  return fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

function emitAck<T>(
  socket: Socket,
  event: string,
  payload: unknown,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error(`${event} acknowledgement timeout`)),
      10000,
    );

    socket.emit(event, payload, (response: T) => {
      clearTimeout(timeout);
      resolve(response);
    });
  });
}

function waitForEvent<T>(socket: Socket, event: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error(`${event} event timeout`)),
      10000,
    );

    socket.once(event, (payload: T) => {
      clearTimeout(timeout);
      resolve(payload);
    });
  });
}

after(async () => {
  sockets.forEach(socket => socket.disconnect());
  await prisma.$disconnect();
});

test('Messaging E2E: REST + Socket.IO', async () => {
  assert.ok(config.jwt.secret, 'JWT_SECRET is missing');

  const requesterToken = await createToken(accounts.requester);
  const donorToken = await createToken(accounts.donor);
  const outsiderToken = await createToken(accounts.outsider);

  const requester = await prisma.user.findUniqueOrThrow({
    where: { email: accounts.requester },
    select: { id: true },
  });

  const donor = await prisma.user.findUniqueOrThrow({
    where: { email: accounts.donor },
    select: { id: true },
  });

  const outsider = await prisma.user.findUniqueOrThrow({
    where: { email: accounts.outsider },
    select: { id: true },
  });

  let conversationId: string | undefined;

  try {
    // 1. Connect all three users
    const requesterSocket = await connectSocket(requesterToken);
    const donorSocket = await connectSocket(donorToken);
    const outsiderSocket = await connectSocket(outsiderToken);

    assert.ok(requesterSocket.connected);
    assert.ok(donorSocket.connected);
    assert.ok(outsiderSocket.connected);

    console.log('✓ Three Socket.IO clients connected');

    // Allow asynchronous server-side handler registration.
    await new Promise(resolve => setTimeout(resolve, 150));

    // 2. Create conversation
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        OR: [
          { userOneId: requester.id, userTwoId: donor.id },
          { userOneId: donor.id, userTwoId: requester.id },
        ],
      },
      select: { id: true },
    });

    const conversationCreatedEvent = existingConversation
      ? null
      : waitForEvent<{ conversationId: string }>(
          donorSocket,
          'conversation:created',
        );

    const createResponse = await apiRequest(
      '/conversations',
      requesterToken,
      'POST',
      { userId: donor.id },
    );

    const createBody = await createResponse.json();

    assert.equal(
      createResponse.status,
      existingConversation ? 200 : 201,
      JSON.stringify(createBody),
    );

    conversationId = createBody.data.conversation.id;
    assert.ok(conversationId);

    if (conversationCreatedEvent) {
      const payload = await conversationCreatedEvent;
      assert.equal(payload.conversationId, conversationId);
    }

    console.log('✓ Conversation created or existing conversation reused');

    // 3. Duplicate conversation must return existing record
    const duplicateResponse = await apiRequest(
      '/conversations',
      donorToken,
      'POST',
      { userId: requester.id },
    );

    const duplicateBody = await duplicateResponse.json();

    assert.equal(duplicateResponse.status, 200);
    assert.equal(duplicateBody.data.conversation.id, conversationId);

    console.log('✓ Duplicate conversation prevented');

    // 4. Unauthorized conversation creation with self
    const selfResponse = await apiRequest(
      '/conversations',
      requesterToken,
      'POST',
      { userId: requester.id },
    );

    assert.equal(selfResponse.status, 400);

    console.log('✓ Self conversation blocked');

    // 5. Outsider cannot access conversation messages
    const forbiddenMessages = await apiRequest(
      `/conversations/${conversationId}/messages`,
      outsiderToken,
    );

    assert.equal(forbiddenMessages.status, 404);

    console.log('✓ Outsider message access blocked');

    // 6. Outsider cannot subscribe to conversation room
    const forbiddenRoom = await emitAck<{
      ok: boolean;
      error?: string;
    }>(outsiderSocket, 'room:subscribe', {
      channel: 'conversation',
      resourceId: conversationId,
    });

    assert.equal(forbiddenRoom.ok, false);
    assert.equal(forbiddenRoom.error, 'forbidden');

    console.log('✓ Outsider room subscription blocked');

    // 7. Valid member subscribes to conversation room
    const roomResult = await emitAck<{
      ok: boolean;
      room: string;
    }>(requesterSocket, 'room:subscribe', {
      channel: 'conversation',
      resourceId: conversationId,
    });

    assert.equal(roomResult.ok, true);

    console.log('✓ Conversation room subscription successful');

    // 8. Send a message
    const clientId = `e2e-message-${Date.now()}`;
    const content = 'Hello from E2E messaging test';

    const newMessageEvent = waitForEvent<{
      conversationId: string;
      message: { id: string; content: string; clientId: string };
    }>(donorSocket, 'message:new');

    const sendResult = await emitAck<{
      ok: boolean;
      message: {
        id: string;
        conversationId: string;
        content: string;
        clientId: string;
      };
    }>(requesterSocket, 'message:send', {
      conversationId,
      content,
      clientId,
    });

    assert.equal(sendResult.ok, true);
    assert.equal(sendResult.message.content, content);
    assert.equal(sendResult.message.clientId, clientId);

    const receivedEvent = await newMessageEvent;

    assert.equal(receivedEvent.conversationId, conversationId);
    assert.equal(receivedEvent.message.id, sendResult.message.id);

    console.log('✓ Message sent and received');

    // 9. Duplicate clientId must return existing message
    const duplicateMessage = await emitAck<{
      ok: boolean;
      message: { id: string; content: string };
    }>(requesterSocket, 'message:send', {
      conversationId,
      content: 'Different retry content',
      clientId,
    });

    assert.equal(duplicateMessage.ok, true);
    assert.equal(duplicateMessage.message.id, sendResult.message.id);
    assert.equal(duplicateMessage.message.content, content);

    const messageCount = await prisma.message.count({
      where: {
        conversationId,
        senderId: requester.id,
        clientId,
      },
    });

    assert.equal(messageCount, 1);

    console.log('✓ Duplicate clientId handled safely');

    // 10. Outsider cannot send a message
    const forbiddenSend = await emitAck<{
      ok: boolean;
      error?: string;
    }>(outsiderSocket, 'message:send', {
      conversationId,
      content: 'Unauthorized message',
      clientId: `e2e-outsider-${Date.now()}`,
    });

    assert.equal(forbiddenSend.ok, false);
    assert.equal(forbiddenSend.error, 'conversation_not_found_or_forbidden');

    console.log('✓ Outsider message send blocked');

    // 11. Typing start and stop
    const typingStart = waitForEvent<{
      conversationId: string;
      userId: string;
    }>(donorSocket, 'typing:start');

    requesterSocket.emit('typing:start', { conversationId });

    const typingPayload = await typingStart;

    assert.equal(typingPayload.conversationId, conversationId);
    assert.equal(typingPayload.userId, requester.id);

    const typingStop = waitForEvent<{
      conversationId: string;
      userId: string;
    }>(donorSocket, 'typing:stop');

    requesterSocket.emit('typing:stop', { conversationId });

    const stopPayload = await typingStop;

    assert.equal(stopPayload.conversationId, conversationId);
    assert.equal(stopPayload.userId, requester.id);

    console.log('✓ Typing start/stop events verified');

    // 12. Outsider read acknowledgement must fail
    const forbiddenRead = await emitAck<{
      ok: boolean;
      error?: string;
    }>(outsiderSocket, 'conversation:read', {
      conversationId,
    });

    assert.equal(forbiddenRead.ok, false);
    assert.equal(forbiddenRead.error, 'conversation_not_found_or_forbidden');

    console.log('✓ Outsider read blocked');

    // 13. Donor marks conversation as read
    const readEvent = waitForEvent<{
      conversationId: string;
      userId: string;
      readAt: string;
    }>(requesterSocket, 'conversation:read');

    const readResult = await emitAck<{ ok: boolean }>(
      donorSocket,
      'conversation:read',
      { conversationId },
    );

    assert.equal(readResult.ok, true);

    const readPayload = await readEvent;

    assert.equal(readPayload.conversationId, conversationId);
    assert.equal(readPayload.userId, donor.id);

    const readConversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    assert.ok(readConversation);
    assert.ok(
      readConversation.userOneId === donor.id
        ? readConversation.userOneLastReadAt
        : readConversation.userTwoLastReadAt,
    );

    console.log('✓ Conversation read event verified');

    // 14. Fetch conversation messages
    const messagesResponse = await apiRequest(
      `/conversations/${conversationId}/messages`,
      requesterToken,
    );

    assert.equal(messagesResponse.status, 200);

    const messagesBody = await messagesResponse.json();

    assert.ok(
      messagesBody.data.messages.some(
        (message: { id: string }) => message.id === sendResult.message.id,
      ),
    );

    console.log('✓ Conversation messages fetched');

    // 15. Fetch conversations
    const conversationsResponse = await apiRequest(
      '/conversations',
      requesterToken,
    );

    assert.equal(conversationsResponse.status, 200);

    const conversationsBody = await conversationsResponse.json();

    assert.ok(
      conversationsBody.data.conversations.some(
        (item: { id: string }) => item.id === conversationId,
      ),
    );

    console.log('✓ Conversations fetched');

    // 16. Delete conversation
    const deletedEvent = waitForEvent<{
      conversationId: string;
    }>(donorSocket, 'conversation:deleted');

    const deleteResponse = await apiRequest(
      `/conversations/${conversationId}`,
      requesterToken,
      'DELETE',
    );

    assert.equal(deleteResponse.status, 200);

    const deletePayload = await deletedEvent;

    assert.equal(deletePayload.conversationId, conversationId);

    const deletedConversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    const remainingMessages = await prisma.message.count({
      where: { conversationId },
    });

    assert.equal(deletedConversation, null);
    assert.equal(remainingMessages, 0);

    console.log('✓ Conversation deleted');
    console.log('✓ Related messages deleted');
  } finally {
    // Delete only the conversation created by this test.
    if (conversationId) {
      await prisma.conversation.deleteMany({
        where: {
          id: conversationId,
          OR: [
            { userOneId: requester.id, userTwoId: donor.id },
            { userOneId: donor.id, userTwoId: requester.id },
          ],
        },
      });
    }
  }
});
