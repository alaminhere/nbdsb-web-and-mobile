import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { io, type Socket } from 'socket.io-client';

import { prisma } from '../../src/db/db.js';
import config from '../../src/config/config.js';
import { hashPassword } from '../../src/helpers/password.js';

const BASE_URL = 'http://127.0.0.1:5000/api/v1';
const SOCKET_URL = 'http://127.0.0.1:5000';
const OLD_PASSWORD = 'Test@123456';
const NEW_PASSWORD = 'NewTest@123456';

let userId = '';
const sockets: Socket[] = [];

after(async () => {
  for (const socket of sockets) socket.disconnect();

  if (userId) {
    await prisma.$transaction([
      prisma.session.deleteMany({ where: { userId } }),
      prisma.user.delete({ where: { id: userId } }),
    ]);
  }

  await prisma.$disconnect();
});

test('Password change revokes all active sessions E2E', async () => {
  const user = await prisma.user.create({
    data: {
      name: 'E2E Password Change',
      email: `e2e.password.${Date.now()}@nbdsb.test`,
      passwordHash: await hashPassword(OLD_PASSWORD),
      role: 'user',
      status: 'active',
    },
  });
  userId = user.id;

  const sessions = await Promise.all(
    ['device-one', 'device-two'].map(deviceId =>
      prisma.session.create({
        data: {
          userId,
          deviceId: `e2e-password-${deviceId}-${Date.now()}`,
          clientType: 'mobile',
        },
      }),
    ),
  );

  const tokens = sessions.map(session =>
    jwt.sign({ userId, sessionId: session.id }, config.jwt.secret, {
      expiresIn: '1h',
    }),
  );

  const socket = io(SOCKET_URL, {
    auth: { token: tokens[0] },
    transports: ['websocket'],
    reconnection: false,
  });
  sockets.push(socket);

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('Socket connection timeout')),
      10000,
    );
    socket.once('connect', () => {
      clearTimeout(timer);
      resolve();
    });
    socket.once('connect_error', error => {
      clearTimeout(timer);
      reject(error);
    });
  });

  const revokedEvent = new Promise<{ sessionId: string }>(resolve => {
    socket.once('session:revoked', resolve);
  });

  const response = await fetch(`${BASE_URL}/users/me/password`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${tokens[0]}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      currentPassword: OLD_PASSWORD,
      newPassword: NEW_PASSWORD,
      confirmPassword: NEW_PASSWORD,
    }),
  });

  const body = await response.json();
  assert.equal(response.status, 200, JSON.stringify(body));

  const event = await revokedEvent;
  assert.ok(sessions.some(session => session.id === event.sessionId));

  const revokedSessions = await prisma.session.findMany({
    where: { userId },
  });

  assert.equal(revokedSessions.length, 2);
  assert.ok(revokedSessions.every(session => session.revokedAt !== null));
  assert.ok(revokedSessions.every(session => session.pushToken === null));

  const oldTokenResponse = await fetch(`${BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${tokens[0]}` },
  });

  assert.equal(oldTokenResponse.status, 401);

  const updatedUser = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
  });

  assert.ok(updatedUser.passwordHash);
  assert.notEqual(updatedUser.passwordHash, await hashPassword(NEW_PASSWORD));

  console.log('✓ Password changed and all active sessions revoked');
});
