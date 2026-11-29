import { prisma } from '../db/db.js';

const REVOKED_RETENTION_DAYS = 30;
const ORPHAN_RETENTION_DAYS = 60;

export async function cleanupSessions() {
  const now = Date.now();
  const revokedCutoff = new Date(now - REVOKED_RETENTION_DAYS * 86_400_000);
  const orphanCutoff = new Date(now - ORPHAN_RETENTION_DAYS * 86_400_000);

  const revoked = await prisma.session.deleteMany({
    where: { revokedAt: { not: null, lt: revokedCutoff } },
  });

  const orphaned = await prisma.session.deleteMany({
    where: { revokedAt: null, lastActiveAt: { lt: orphanCutoff } },
  });

  return {
    revokedDeleted: revoked.count,
    orphanedDeleted: orphaned.count,
    total: revoked.count + orphaned.count,
  };
}
