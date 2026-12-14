import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { io, type Socket } from 'socket.io-client';

import { prisma } from '../../src/db/db.js';
import config from '../../src/config/config.js';

const BASE_URL = 'http://127.0.0.1:5000/api/v1';
const SOCKET_URL = 'http://127.0.0.1:5000';
const ADMIN_EMAIL = 'e2e.admin@nbdsb.test';
let socket: Socket | undefined;

async function createAdminToken() {
  const user = await prisma.user.findUnique({
    where: { email: ADMIN_EMAIL },
    include: { sessions: true },
  });
  assert.ok(user, `Test admin not found: ${ADMIN_EMAIL}`);
  const session = user.sessions.find(item => !item.revokedAt);
  assert.ok(session, 'Active admin session not found');
  return { userId: user.id, token: jwt.sign({ userId: user.id, sessionId: session.id }, config.jwt.secret, { expiresIn: '1h' }) };
}

function waitForEvent<T>(event: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${event} event timeout`)), 10000);
    socket!.once(event, (payload: T) => { clearTimeout(timer); resolve(payload); });
  });
}

async function request(path: string, token: string, method = 'GET', body?: unknown) {
  return fetch(`${BASE_URL}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

after(async () => {
  socket?.disconnect();
  await prisma.$disconnect();
});

test('Campaign CRUD Socket.IO E2E', async () => {
  const { userId, token } = await createAdminToken();
  socket = io(SOCKET_URL, { auth: { token }, transports: ['websocket'], reconnection: false });
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Socket connection timeout')), 10000);
    socket!.once('connect', () => { clearTimeout(timer); resolve(); });
    socket!.once('connect_error', error => { clearTimeout(timer); reject(error); });
  });
  await new Promise(resolve => setTimeout(resolve, 100));

  const prefix = `E2E Campaign ${Date.now()}`;
  let campaignId: string | undefined;
  try {
    const createdEvent = waitForEvent<{ campaignId: string }>('campaign:created');
    const createResponse = await request('/admin/campaigns', token, 'POST', {
      title: `${prefix} Lifecycle`,
      content: 'Automated Socket.IO campaign lifecycle test content.',
      isFeatured: false,
    });
    const createBody = await createResponse.json();
    assert.equal(createResponse.status, 201, JSON.stringify(createBody));
    campaignId = createBody?.data?.campaign?.id;
    assert.ok(campaignId, 'Campaign ID missing');
    assert.equal((await createdEvent).campaignId, campaignId);
    assert.equal((await prisma.campaign.findUnique({ where: { id: campaignId } }))?.authorId, userId);
    console.log('✓ campaign:created received and DB verified');

    const updatedEvent = waitForEvent<{ campaignId: string }>('campaign:updated');
    const updateResponse = await request(`/admin/campaigns/${campaignId}`, token, 'PATCH', {
      content: 'Updated automated campaign content.',
    });
    assert.equal(updateResponse.status, 200);
    assert.equal((await updatedEvent).campaignId, campaignId);
    assert.equal((await prisma.campaign.findUnique({ where: { id: campaignId } }))?.content, 'Updated automated campaign content.');
    console.log('✓ campaign:updated received and DB verified');

    const deletedEvent = waitForEvent<{ campaignId: string }>('campaign:deleted');
    const deleteResponse = await request(`/admin/campaigns/${campaignId}`, token, 'DELETE');
    assert.equal(deleteResponse.status, 200);
    assert.equal((await deletedEvent).campaignId, campaignId);
    assert.equal(await prisma.campaign.findUnique({ where: { id: campaignId } }), null);
    console.log('✓ campaign:deleted received and DB verified');
  } finally {
    if (campaignId) await prisma.campaign.deleteMany({ where: { id: campaignId, authorId: userId, title: `${prefix} Lifecycle` } });
  }
});
