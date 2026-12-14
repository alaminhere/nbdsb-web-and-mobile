import { prisma } from '../db/db.js';

const REVOKED_RETENTION_DAYS = 30;
const ORPHAN_RETENTION_DAYS = 60;
const NTF_RETENTION_HRS = 24;
const MSG_RETENTION_DAYS = 60;

export async function cleanupSessions() {
  const now = Date.now();
  const revokedCutoff = new Date(now - REVOKED_RETENTION_DAYS * 86_400_000);
  const orphanCutoff = new Date(now - ORPHAN_RETENTION_DAYS * 86_400_000);
  const notificationCutoff = new Date(now - NTF_RETENTION_HRS * 60 * 60 * 1000);
  const messageCutoff = new Date(now - MSG_RETENTION_DAYS * 86_400_000);

  const revoked = await prisma.session.deleteMany({
    where: { revokedAt: { not: null, lt: revokedCutoff } },
  });

  const orphaned = await prisma.session.deleteMany({
    where: { revokedAt: null, lastActiveAt: { lt: orphanCutoff } },
  });

  const notifications = await prisma.notification.deleteMany({
    where: {
      isRead: true,
      createdAt: {
        lt: notificationCutoff,
      },
    },
  });

  const messages = await prisma.message.deleteMany({
    where: { createdAt: { lt: messageCutoff } },
  });

  return {
    revokedDeleted: revoked.count,
    orphanedDeleted: orphaned.count,
    notificationDeleted: notifications.count,
    messageDeleted: messages.count,
    total:
      revoked.count + orphaned.count + notifications.count + messages.count,
  };
}
