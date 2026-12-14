import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { io, type Socket } from 'socket.io-client';

import { prisma } from '../../src/db/db.js';

const BASE_URL = 'http://127.0.0.1:5000/api/v1';

const EMAIL = 'e2e.requester@nbdsb.test';
const PASSWORD = 'Test@123456';
const DEVICE_ID = 'e2e-auth-device-requester';
const SOCKET_URL = 'http://127.0.0.1:5000';
let socket: Socket | undefined;

function waitForSessionRevoked(): Promise<{ sessionId: string }> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('session:revoked event timeout')), 10000);
    socket!.once('session:revoked', (payload: { sessionId: string }) => { clearTimeout(timer); resolve(payload); });
  });
}

const headers = {
  'Content-Type': 'application/json',
  'x-client-type': 'mobile',
  'x-device-id': DEVICE_ID,
};

function findString(value: unknown, key: string): string | undefined {
  if (!value || typeof value !== 'object') return undefined;

  const object = value as Record<string, unknown>;

  if (typeof object[key] === 'string') {
    return object[key] as string;
  }

  for (const child of Object.values(object)) {
    const result = findString(child, key);
    if (result) return result;
  }

  return undefined;
}

after(async () => {
  socket?.disconnect();
  await prisma.$disconnect();
});

test('Authentication + Session E2E', async () => {
  // 1. Invalid password
  const invalidLogin = await fetch(`${BASE_URL}/auth/signin`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      identifier: EMAIL,
      password: 'WrongPassword123',
    }),
  });

  assert.equal(invalidLogin.status, 400);
  console.log('✓ Invalid password rejected');

  // 2. Valid login
  const loginResponse = await fetch(`${BASE_URL}/auth/signin`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      identifier: EMAIL,
      password: PASSWORD,
    }),
  });

  const loginBody: unknown = await loginResponse.json();

  assert.equal(
    loginResponse.status,
    200,
    `Login failed: ${JSON.stringify(loginBody)}`,
  );

  const token = findString(loginBody, 'token');
  assert.ok(token, 'JWT token missing from login response');

  console.log('✓ Valid login successful');

  // 3. Verify session in database
  const user = await prisma.user.findUnique({
    where: { email: EMAIL },
  });

  assert.ok(user);

  const session = await prisma.session.findUnique({
    where: {
      userId_deviceId: {
        userId: user.id,
        deviceId: DEVICE_ID,
      },
    },
  });

  assert.ok(session, 'Login session not found');
  assert.equal(session.revokedAt, null);

  console.log('✓ Active session created');

  // 4. Authenticated /me
  const meResponse = await fetch(`${BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const meBody: unknown = await meResponse.json();

  assert.equal(
    meResponse.status,
    200,
    `Auth me failed: ${JSON.stringify(meBody)}`,
  );

  console.log('✓ Authenticated /me successful');

  socket = io(SOCKET_URL, { auth: { token }, transports: ['websocket'], reconnection: false });
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Socket connection timeout')), 10000);
    socket!.once('connect', () => { clearTimeout(timer); resolve(); });
    socket!.once('connect_error', error => { clearTimeout(timer); reject(error); });
  });
  const revokedEvent = waitForSessionRevoked();

  // 5. Invalid token
  const invalidTokenResponse = await fetch(`${BASE_URL}/auth/me`, {
    headers: {
      Authorization: 'Bearer invalid.jwt.token',
    },
  });

  assert.equal(invalidTokenResponse.status, 401);

  console.log('✓ Invalid token rejected');

  // 6. Logout
  const logoutResponse = await fetch(`${BASE_URL}/auth/signout`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  assert.equal(logoutResponse.status, 200);
  assert.equal((await revokedEvent).sessionId, session.id);

  console.log('✓ Logout successful + session:revoked event received');

  // 7. Verify session revoked
  const revokedSession = await prisma.session.findUnique({
    where: { id: session.id },
  });

  assert.ok(revokedSession?.revokedAt);

  console.log('✓ Session revoked in database');

  // 8. Reuse old token after logout
  const afterLogoutResponse = await fetch(`${BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  assert.equal(afterLogoutResponse.status, 401);

  console.log('✓ Revoked token rejected');
});
