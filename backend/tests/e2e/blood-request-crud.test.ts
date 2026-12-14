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

  assert.ok(user, `User not found: ${email}`);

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

function waitForSocketEvent(event: string) {
  return new Promise<unknown>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`${event} event timeout`)),
      10000,
    );

    socket!.once(event, payload => {
      clearTimeout(timer);
      resolve(payload);
    });
  });
}

after(async () => {
  socket?.disconnect();
  await prisma.$disconnect();
});

test('Blood request CRUD + ownership E2E', async () => {
  const requesterToken = await createToken('e2e.requester@nbdsb.test');

  const donorToken = await createToken('e2e.donor@nbdsb.test');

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

  console.log('✓ Requester Socket.IO connected');

  // Create request
  const createdEvent = waitForSocketEvent('blood-request:created');
  const createResponse = await fetch(`${BASE_URL}/blood-requests`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${requesterToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      patientName: 'E2E CRUD Patient',
      bloodGroup: 'A_POS',
      unitsNeeded: 1,
      hospitalName: 'Dhaka Medical College Hospital',
      division: 'Dhaka',
      district: 'Dhaka',
      contactPhone: '01700000000',
      details: 'CRUD ownership E2E test',
      urgency: 'normal',
    }),
  });

  const createBody: unknown = await createResponse.json();

  assert.equal(
    createResponse.status,
    201,
    `Create failed: ${JSON.stringify(createBody)}`,
  );


  const requestId = createBody?.data?.request?.id;
  assert.ok(requestId, `Request ID missing: ${JSON.stringify(createBody)}`);
  
  console.log('✓ Blood request created');
  const createdPayload = await createdEvent;
  assert.equal(createdPayload.requestId, requestId);

  console.log('✓ blood-request:created event received');
  // Another user cannot update
  const forbiddenUpdate = await fetch(
    `${BASE_URL}/blood-requests/${requestId}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${donorToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        patientName: 'Unauthorized Update',
      }),
    },
  );

  assert.equal(forbiddenUpdate.status, 403);
  console.log('✓ Another user cannot update request');

  // Another user cannot delete
  const forbiddenDelete = await fetch(
    `${BASE_URL}/blood-requests/${requestId}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${donorToken}`,
      },
    },
  );

  assert.equal(forbiddenDelete.status, 403);
  console.log('✓ Another user cannot delete request');

  // Owner can update
  const updateEvent = waitForSocketEvent('blood-request:updated');

  const updateResponse = await fetch(
    `${BASE_URL}/blood-requests/${requestId}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${requesterToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        patientName: 'E2E Updated Patient',
      }),
    },
  );

  assert.equal(updateResponse.status, 200);
  await updateEvent;

  console.log('✓ Owner successfully updated request');
  console.log('✓ blood-request:updated event received');

  const updatedRequest = await prisma.bloodRequest.findUnique({
    where: { id: requestId },
  });

  assert.equal(updatedRequest?.patientName, 'E2E Updated Patient');

  console.log('✓ Updated data verified in database');

  // Owner can delete
  const deleteEvent = waitForSocketEvent('blood-request:deleted');

  const deleteResponse = await fetch(
    `${BASE_URL}/blood-requests/${requestId}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${requesterToken}`,
      },
    },
  );

  assert.equal(deleteResponse.status, 200);
  await deleteEvent;

  console.log('✓ Owner successfully deleted request');
  console.log('✓ blood-request:deleted event received');

  const deletedRequest = await prisma.bloodRequest.findUnique({
    where: { id: requestId },
  });

  assert.equal(deletedRequest, null);

  console.log('✓ Deleted record verified in database');
});
