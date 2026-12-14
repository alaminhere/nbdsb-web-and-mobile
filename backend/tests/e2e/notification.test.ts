import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { io, type Socket } from 'socket.io-client';
import { prisma } from '../../src/db/db.js';

const BASE_URL = 'http://127.0.0.1:5000/api/v1';
const PASSWORD = 'Test@123456';
const SOCKET_URL = 'http://127.0.0.1:5000';
let socket: Socket | undefined;

function waitForEvent<T>(event: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${event} event timeout`)), 10000);
    socket!.once(event, (payload: T) => { clearTimeout(timer); resolve(payload); });
  });
}

const accounts = {
  owner: 'e2e.requester@nbdsb.test',
  other: 'e2e.donor@nbdsb.test',
};

async function login(email: string, deviceId: string) {
  const response = await fetch(`${BASE_URL}/auth/signin`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-client-type': 'mobile',
      'x-device-id': deviceId,
    },
    body: JSON.stringify({
      identifier: email,
      password: PASSWORD,
    }),
  });

  const body = await response.json();
  assert.equal(response.status, 200, JSON.stringify(body));
  return body.data.token as string;
}

async function request(path: string, token: string, method = 'GET') {
  return fetch(`${BASE_URL}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}` },
  });
}

after(async () => {
  socket?.disconnect();
  await prisma.$disconnect();
});

test('Notification E2E', async () => {
  const ownerToken = await login(accounts.owner, 'e2e-notification-owner');

  const otherToken = await login(accounts.other, 'e2e-notification-other');

  socket = io(SOCKET_URL, { auth: { token: ownerToken }, transports: ['websocket'], reconnection: false });
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Socket connection timeout')), 10000);
    socket!.once('connect', () => { clearTimeout(timer); resolve(); });
    socket!.once('connect_error', error => { clearTimeout(timer); reject(error); });
  });
  await new Promise(resolve => setTimeout(resolve, 100));

  const owner = await prisma.user.findUniqueOrThrow({
    where: { email: accounts.owner },
    select: { id: true },
  });

  const other = await prisma.user.findUniqueOrThrow({
    where: { email: accounts.other },
    select: { id: true },
  });

  const prefix = `E2E Notification ${Date.now()}`;

  // Create isolated test notifications.
  const created = await prisma.notification.createMany({
    data: [
      {
        userId: owner.id,
        type: 'new_campaign',
        title: `${prefix} Read`,
        body: 'Read test',
        data: { e2e: true },
      },
      {
        userId: owner.id,
        type: 'new_message',
        title: `${prefix} Bulk`,
        body: 'Bulk read test',
        data: { e2e: true },
      },
      {
        userId: owner.id,
        type: 'request_approved',
        title: `${prefix} Delete`,
        body: 'Delete test',
        data: { e2e: true },
      },
      {
        userId: owner.id,
        type: 'new_campaign',
        title: `${prefix} Bulk Delete`,
        body: 'Bulk delete test',
        data: { e2e: true },
      },
      {
        userId: other.id,
        type: 'new_campaign',
        title: `${prefix} Other`,
        body: 'Other user test',
        data: { e2e: true },
      },
    ],
  });

  assert.equal(created.count, 5);

  const testNotifications = await prisma.notification.findMany({
    where: {
      userId: owner.id,
      title: { startsWith: prefix },
    },
    select: { id: true, title: true },
  });

  const findId = (suffix: string) => {
    const item = testNotifications.find(item => item.title.endsWith(suffix));
    assert.ok(item, `Missing notification: ${suffix}`);
    return item.id;
  };

  const readId = findId('Read');
  const bulkId = findId('Bulk');
  const deleteId = findId('Delete');
  const bulkDeleteId = findId('Bulk Delete');

  try {
    // 1. List notifications
    const listResponse = await request('/notifications', ownerToken);
    assert.equal(listResponse.status, 200);

    const listBody = await listResponse.json();
    assert.ok(
      listBody.data.notifications.some(
        (item: { id: string }) => item.id === readId,
      ),
    );

    console.log('✓ Notifications fetched');

    // 2. Unread count
    const countResponse = await request(
      '/notifications/unread-count',
      ownerToken,
    );
    assert.equal(countResponse.status, 200);

    const countBody = await countResponse.json();
    assert.ok(countBody.data.count >= 4);

    console.log('✓ Unread count fetched');

    // 3. Unread only filter
    const unreadResponse = await request(
      '/notifications?unreadOnly=true',
      ownerToken,
    );
    assert.equal(unreadResponse.status, 200);

    const unreadBody = await unreadResponse.json();
    assert.ok(
      unreadBody.data.notifications.every(
        (item: { isRead: boolean }) => !item.isRead,
      ),
    );

    console.log('✓ Unread filter verified');

    // 4. Other user cannot mark notification as read
    const forbiddenRead = await request(
      `/notifications/${readId}/read`,
      otherToken,
      'PATCH',
    );
    assert.equal(forbiddenRead.status, 404);

    console.log('✓ Other user read blocked');

    // 5. Other user cannot delete notification
    const forbiddenDelete = await request(
      `/notifications/${readId}`,
      otherToken,
      'DELETE',
    );
    assert.equal(forbiddenDelete.status, 404);

    console.log('✓ Other user delete blocked');

    // 6. Mark one as read
    const readEvent = waitForEvent<{ notificationId: string }>('notification:read');
    const markResponse = await request(
      `/notifications/${readId}/read`,
      ownerToken,
      'PATCH',
    );
    assert.equal(markResponse.status, 200);

    const marked = await prisma.notification.findUnique({
      where: { id: readId },
    });
    assert.equal(marked?.isRead, true);
    assert.equal((await readEvent).notificationId, readId);

    console.log('✓ Single notification marked read + notification:read received');

    // 7. Mark all as read
    const readAllEvent = waitForEvent<{ notificationId: null }>('notification:read');
    const markAllResponse = await request(
      '/notifications/read-all',
      ownerToken,
      'PATCH',
    );
    assert.equal(markAllResponse.status, 200);

    const remainingUnread = await prisma.notification.count({
      where: {
        userId: owner.id,
        title: { startsWith: prefix },
        isRead: false,
      },
    });

    assert.equal(remainingUnread, 0);
    assert.equal((await readAllEvent).notificationId, null);

    console.log('✓ All notifications marked read + bulk notification:read received');

    // 8. Delete one
    const deletedEvent = waitForEvent<{ notificationId: string }>('notification:deleted');
    const deleteResponse = await request(
      `/notifications/${deleteId}`,
      ownerToken,
      'DELETE',
    );
    assert.equal(deleteResponse.status, 200);

    const deleted = await prisma.notification.findUnique({
      where: { id: deleteId },
    });
    assert.equal(deleted, null);
    assert.equal((await deletedEvent).notificationId, deleteId);

    console.log('✓ Single notification deleted + notification:deleted received');

    // Do not call DELETE /notifications here: it would erase unrelated
    // notifications belonging to the shared seeded requester account.
    const otherNotification = await prisma.notification.findFirst({
      where: { userId: other.id, title: `${prefix} Other` },
    });
    assert.ok(otherNotification);
    console.log('✓ Other user notification preserved');
  } finally {
    // Cleanup only notifications created by this test.
    await prisma.notification.deleteMany({
      where: {
        userId: { in: [owner.id, other.id] },
        title: { startsWith: prefix },
      },
    });
  }
});
    