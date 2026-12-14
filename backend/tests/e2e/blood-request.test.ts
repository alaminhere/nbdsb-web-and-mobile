import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { io, type Socket } from 'socket.io-client';

import { prisma } from '../../src/db/db.js';
import config from '../../src/config/config.js';

const BASE_URL = 'http://127.0.0.1:5000/api/v1';
const SOCKET_URL = 'http://127.0.0.1:5000';

const PASSWORD_NOTE = 'Test@123456';

let requesterToken = '';
let moderatorToken = '';
let socket: Socket | undefined;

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

function findId(value: unknown): string | undefined {
  if (!value || typeof value !== 'object') return undefined;

  const object = value as Record<string, unknown>;

  if (typeof object.id === 'string') return object.id;

  for (const child of Object.values(object)) {
    const id = findId(child);
    if (id) return id;
  }

  return undefined;
}

after(async () => {
  socket?.disconnect();
  await prisma.$disconnect();
});

test('Blood request rejection E2E: REST + Socket.IO + Notification', async () => {
  assert.ok(config.jwt.secret, 'JWT_SECRET is missing');

  requesterToken = await createToken('e2e.requester@nbdsb.test');
  moderatorToken = await createToken('e2e.moderator@nbdsb.test');

  // 1. Connect requester socket
  socket = io(SOCKET_URL, {
    auth: { token: requesterToken },
    transports: ['websocket'],
    reconnection: false,
  });

  await new Promise<void>((resolve, reject) => {
    socket!.once('connect', resolve);
    socket!.once('connect_error', reject);
    setTimeout(() => reject(new Error('Socket connection timeout')), 10000);
  });

  assert.equal(socket.connected, true);
  console.log('✓ Requester Socket.IO connected');

  // 2. Create blood request
  const createResponse = await fetch(`${BASE_URL}/blood-requests`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${requesterToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      patientName: 'E2E Test Patient',
      bloodGroup: 'A_POS',
      unitsNeeded: 2,
      hospitalName: 'Dhaka Medical College Hospital',
      division: 'Dhaka',
      district: 'Dhaka',
      contactPhone: '01700000000',
      details: 'Automated E2E test request',
      urgency: 'urgent',
    }),
  });

  const createBody: unknown = await createResponse.json();

  assert.equal(
    createResponse.status,
    201,
    `Create failed: ${JSON.stringify(createBody)}`,
  );

  const requestId = findId(createBody);
  assert.ok(requestId, 'Request ID missing from create response');

  console.log(`✓ Blood request created: ${requestId}`);

  // 3. Rejection without reason must fail
  const invalidResponse = await fetch(
    `${BASE_URL}/admin/blood-requests/${requestId}/status`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${moderatorToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: 'rejected' }),
    },
  );

  assert.equal(invalidResponse.status, 400);
  console.log('✓ Rejection without reason blocked');

  // 4. Listen for notification before rejection
  const notificationEvent = new Promise<unknown>((resolve, reject) => {
    socket!.once('notification:new', resolve);
    setTimeout(
      () => reject(new Error('notification:new event timeout')),
      10000,
    );
  });

  // 5. Moderator rejects request with reason
  const reason = 'Required information could not be verified';

  const rejectResponse = await fetch(
    `${BASE_URL}/admin/blood-requests/${requestId}/status`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${moderatorToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: 'rejected',
        reason,
      }),
    },
  );

  const rejectBody: unknown = await rejectResponse.json();

  assert.equal(
    rejectResponse.status,
    200,
    `Reject failed: ${JSON.stringify(rejectBody)}`,
  );

  console.log('✓ Moderator rejected blood request');

  // 6. Verify Socket.IO notification
  const eventPayload = await notificationEvent;
  assert.ok(eventPayload, 'Empty notification event');

  console.log('✓ notification:new event received');

  // 7. Verify database status and notification
  const updatedRequest = await prisma.bloodRequest.findUnique({
    where: { id: requestId },
  });

  assert.equal(updatedRequest?.status, 'rejected');

  const notification = await prisma.notification.findFirst({
    where: {
      userId: updatedRequest!.requesterId,
      type: 'request_rejected',
      data: {
        path: '$.requestId',
        equals: requestId,
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  assert.ok(notification, 'Rejection notification not found');

  const notificationData = notification.data as Record<string, unknown>;

  assert.equal(notificationData.requestId, requestId);
  assert.equal(notificationData.reason, reason);

  console.log('✓ Database status verified');
  console.log('✓ Notification type and rejection reason verified');
  console.log(`✓ Test password used: ${PASSWORD_NOTE}`);
});
