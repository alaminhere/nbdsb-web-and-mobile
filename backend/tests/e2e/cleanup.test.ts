import { test, after } from 'node:test';
import assert from 'node:assert/strict';

import { prisma } from '../../src/db/db.js';
import { cleanupSessions } from '../../src/services/sessionCleanup.service.js';

const DAY = 86_400_000;
const HOUR = 3_600_000;

const OWNER_EMAIL = 'e2e.requester@nbdsb.test';
const OTHER_EMAIL = 'e2e.donor@nbdsb.test';

after(async () => {
  await prisma.$disconnect();
});

test('Cleanup retention E2E', async () => {
  const owner = await prisma.user.findUniqueOrThrow({
    where: { email: OWNER_EMAIL },
    select: { id: true },
  });

  const other = await prisma.user.findUniqueOrThrow({
    where: { email: OTHER_EMAIL },
    select: { id: true },
  });

  const now = Date.now();
  const oldNotificationDate = new Date(now - 25 * HOUR);
  const oldMessageDate = new Date(now - 61 * DAY);
  const oldRevokedDate = new Date(now - 31 * DAY);
  const oldSessionDate = new Date(now - 61 * DAY);

  const notifications = await Promise.all([
    prisma.notification.create({
      data: {
        userId: owner.id,
        type: 'new_campaign',
        title: `Cleanup read ${now}`,
        isRead: true,
        createdAt: oldNotificationDate,
      },
    }),
    prisma.notification.create({
      data: {
        userId: owner.id,
        type: 'new_campaign',
        title: `Cleanup unread ${now}`,
        isRead: false,
        createdAt: oldNotificationDate,
      },
    }),
    prisma.notification.create({
      data: {
        userId: owner.id,
        type: 'new_campaign',
        title: `Cleanup recent ${now}`,
        isRead: true,
        createdAt: new Date(now - HOUR),
      },
    }),
  ]);

  let conversation = await prisma.conversation.findFirst({
    where: {
      OR: [
        { userOneId: owner.id, userTwoId: other.id },
        { userOneId: other.id, userTwoId: owner.id },
      ],
    },
    select: { id: true },
  });

  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: {
        userOneId: owner.id,
        userTwoId: other.id,
      },
      select: { id: true },
    });
  }

  const messages = await Promise.all([
    prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: owner.id,
        content: `Old cleanup message ${now}`,
        createdAt: oldMessageDate,
      },
    }),
    prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: owner.id,
        content: `Recent cleanup message ${now}`,
      },
    }),
  ]);

  const sessions = await Promise.all([
    prisma.session.create({
      data: {
        userId: owner.id,
        deviceId: `cleanup-revoked-${now}`,
        clientType: 'mobile',
        revokedAt: oldRevokedDate,
      },
    }),
    prisma.session.create({
      data: {
        userId: owner.id,
        deviceId: `cleanup-inactive-${now}`,
        clientType: 'mobile',
        lastActiveAt: oldSessionDate,
      },
    }),
    prisma.session.create({
      data: {
        userId: owner.id,
        deviceId: `cleanup-recent-${now}`,
        clientType: 'mobile',
      },
    }),
  ]);

  try {
    await cleanupSessions();

    const remainingNotifications = await prisma.notification.findMany({
      where: { id: { in: notifications.map(item => item.id) } },
      select: { id: true },
    });

    assert.deepEqual(
      remainingNotifications.map(item => item.id).sort(),
      [notifications[1].id, notifications[2].id].sort(),
      'Old read notification should be deleted; unread and recent should remain',
    );

    const remainingMessages = await prisma.message.findMany({
      where: { id: { in: messages.map(item => item.id) } },
      select: { id: true },
    });

    assert.deepEqual(
      remainingMessages.map(item => item.id),
      [messages[1].id],
      'Old message should be deleted; recent message should remain',
    );

    const remainingSessions = await prisma.session.findMany({
      where: { id: { in: sessions.map(item => item.id) } },
      select: { id: true },
    });

    assert.deepEqual(
      remainingSessions.map(item => item.id),
      [sessions[2].id],
      'Old revoked and inactive sessions should be deleted',
    );

    console.log('✓ Read notification retention: 24 hours');
    console.log('✓ Unread notification preserved');
    console.log('✓ Message retention: 60 days');
    console.log('✓ Revoked session retention: 30 days');
    console.log('✓ Inactive session retention: 60 days');
  } finally {
    await prisma.notification.deleteMany({
      where: { id: { in: notifications.map(item => item.id) } },
    });

    await prisma.message.deleteMany({
      where: { id: { in: messages.map(item => item.id) } },
    });

    await prisma.session.deleteMany({
      where: { id: { in: sessions.map(item => item.id) } },
    });
  }
});
