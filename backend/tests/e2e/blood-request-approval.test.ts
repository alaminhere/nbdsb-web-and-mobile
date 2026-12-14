import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { io, type Socket } from 'socket.io-client';

import { prisma } from '../../src/db/db.js';
import config from '../../src/config/config.js';

const BASE_URL = 'http://127.0.0.1:5000/api/v1';
const SOCKET_URL = 'http://127.0.0.1:5000';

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

test('Blood request approval E2E: REST + Socket.IO + Notification', async () => {
  assert.ok(config.jwt.secret, 'JWT_SECRET is missing');

  const requesterToken = await createToken('e2e.requester@nbdsb.test');

  const moderatorToken = await createToken('e2e.moderator@nbdsb.test');

  socket = io(SOCKET_URL, {
    auth: { token: requesterToken },
    transports: ['websocket'],
    reconnection: false,
  });

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('Socket connection timeout')),
      10000,
    );

    socket!.once('connect', () => {
      clearTimeout(timer);
      resolve();
    });

    socket!.once('connect_error', error => {
      clearTimeout(timer);
      reject(error);
    });
  });

  assert.equal(socket.connected, true);
  console.log('✓ Requester Socket.IO connected');

  const createResponse = await fetch(`${BASE_URL}/blood-requests`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${requesterToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      patientName: 'E2E Approval Patient',
      bloodGroup: 'A_POS',
      unitsNeeded: 1,
      hospitalName: 'Dhaka Medical College Hospital',
      division: 'Dhaka',
      district: 'Dhaka',
      contactPhone: '01700000000',
      details: 'Automated approval E2E test',
      urgency: 'normal',
    }),
  });

  const createBody: unknown = await createResponse.json();

  assert.equal(
    createResponse.status,
    201,
    `Create failed: ${JSON.stringify(createBody)}`,
  );

  const requestId = findId(createBody);
  assert.ok(requestId, 'Request ID missing');

  console.log(`✓ Blood request created: ${requestId}`);

  const notificationEvent = new Promise<unknown>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('notification:new event timeout')),
      10000,
    );

    socket!.once('notification:new', payload => {
      clearTimeout(timer);
      resolve(payload);
    });
  });

  const approveResponse = await fetch(
    `${BASE_URL}/admin/blood-requests/${requestId}/status`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${moderatorToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: 'approved' }),
    },
  );

  const approveBody: unknown = await approveResponse.json();

  assert.equal(
    approveResponse.status,
    200,
    `Approval failed: ${JSON.stringify(approveBody)}`,
  );

  console.log('✓ Moderator approved blood request');

  const eventPayload = await notificationEvent;
  assert.ok(eventPayload);

  console.log('✓ notification:new event received');

  const updatedRequest = await prisma.bloodRequest.findUnique({
    where: { id: requestId },
  });

  assert.equal(updatedRequest?.status, 'approved');

  console.log('✓ Database status verified');

  const notification = await prisma.notification.findFirst({
    where: {
      userId: updatedRequest!.requesterId,
      type: 'request_approved',
    },
    orderBy: { createdAt: 'desc' },
  });

  assert.ok(notification, 'Approval notification not found');

  const notificationData = notification.data as Record<string, unknown>;

  assert.equal(notificationData.requestId, requestId);

  console.log('✓ Approval notification verified');
});
