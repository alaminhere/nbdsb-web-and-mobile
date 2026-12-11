import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { prisma } from '../db/db.js';
import { emitToUser } from '../socket/event.emitter.js';
import type { Prisma } from '../generated/prisma/client.js';
import config from '../config/config.js';

/*=========================================*
 * NOTIFICATION SERVICE
 * controller gives: who + type + title + body + data
 * service does:     save in db -> socket notification:new -> FCM push
 *=========================================*/

export type NotifyInput = {
  type: Prisma.NotificationUncheckedCreateInput['type'];
  title: string;
  body?: string | null;
  data?: Record<string, string>;
};

const BATCH = 500;
let fcmReady: boolean | null = null;

function initFcm(): boolean {
  if (fcmReady !== null) return fcmReady;
  const raw = config.firebase.firebaseServiceAccount;
  if (!raw) {
    return (fcmReady = false);
  }
  try {
    if (getApps().length === 0)
      initializeApp({ credential: cert(JSON.parse(raw)) });
    return (fcmReady = true);
  } catch (e) {
    console.error('[fcm] init failed', e);
    return (fcmReady = false);
  }
}

const DEAD_TOKEN_CODES = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
]);

// returns the tokens Firebase says are dead (app uninstalled / token rotated)
async function sendPush(
  tokens: string[],
  input: NotifyInput,
): Promise<string[]> {
  const unique = [...new Set(tokens)];
  if (unique.length === 0 || !initFcm()) return [];

  const dead: string[] = [];
  for (let i = 0; i < unique.length; i += 500) {
    const batch = unique.slice(i, i + 500);
    try {
      const res = await getMessaging().sendEachForMulticast({
        tokens: batch,
        notification: {
          title: input.title,
          ...(input.body ? { body: input.body } : {}),
        },
        data: { type: input.type, ...(input.data ?? {}) },
      });
      res.responses.forEach((r, idx) => {
        const code = r.error?.code;
        const token = batch[idx];
        if (!r.success && code && token && DEAD_TOKEN_CODES.has(code))
          dead.push(token);
      });
    } catch (e) {
      console.error('[fcm] send failed', e);
    }
  }
  return dead;
}

/*-----------------------------------------*
 * THE MAIN FUNCTION
 * never throws, so callers can simply:  void sendNotification(...)
 *-----------------------------------------*/
export async function sendNotification(
  userIds: string[],
  input: NotifyInput,
): Promise<void> {
  try {
    const ids = [...new Set(userIds)];

    for (let i = 0; i < ids.length; i += BATCH) {
      const chunk = ids.slice(i, i + BATCH);
      try {
        // 1. save one row per user
        const rows = await prisma.$transaction(
          chunk.map(userId =>
            prisma.notification.create({
              data: {
                userId,
                type: input.type,
                title: input.title,
                body: input.body ?? null,
                data: input.data ?? {},
              },
              select: {
                id: true,
                userId: true,
                type: true,
                title: true,
                body: true,
                data: true,
                isRead: true,
                createdAt: true,
              },
            }),
          ),
        );

        // 2. live, to every open device of that user
        for (const n of rows) {
          emitToUser(n.userId, 'notification:new', {
            ...n,
            createdAt: n.createdAt.toISOString(),
          });
        }

        // 3. FCM, only sessions with pushEnabled and a token
        const sessions = await prisma.session.findMany({
          where: {
            userId: { in: chunk },
            revokedAt: null,
            pushEnabled: true,
            pushToken: { not: null },
          },
          select: { pushToken: true },
        });
        const tokens = sessions
          .map(s => s.pushToken)
          .filter((t): t is string => !!t);

        const dead = await sendPush(tokens, input);
        if (dead.length > 0) {
          await prisma.session.updateMany({
            where: { pushToken: { in: dead } },
            data: { pushToken: null },
          });
        }
      } catch (e) {
        console.error('[notification] batch failed', e);
      }
    }
  } catch (e) {
    console.error('[notification] failed', e);
  }
}

/*-----------------------------------------*
 * every active user except one (e.g. new campaign -> all but its author)
 *-----------------------------------------*/
export async function sendNotificationToAllUsers(
  excludeUserId: string,
  input: NotifyInput,
): Promise<void> {
  try {
    let cursor: string | undefined;
    for (;;) {
      const users = await prisma.user.findMany({
        where: { status: 'active', id: { not: excludeUserId } },
        select: { id: true },
        orderBy: { id: 'asc' },
        take: BATCH,
        ...(cursor && { cursor: { id: cursor }, skip: 1 }),
      });
      if (users.length === 0) break;

      await sendNotification(
        users.map(u => u.id),
        input,
      );

      if (users.length < BATCH) break;
      cursor = users.at(-1)?.id;
    }
  } catch (e) {
    console.error('[notification] send-to-all failed', e);
  }
}

/*-----------------------------------------*
 * small helpers for choosing who gets it
 *-----------------------------------------*/
export const bloodLabel = (group: string) =>
  ({
    A_POS: 'A+',
    A_NEG: 'A-',
    B_POS: 'B+',
    B_NEG: 'B-',
    O_POS: 'O+',
    O_NEG: 'O-',
    AB_POS: 'AB+',
    AB_NEG: 'AB-',
  })[group as 'A_POS'] ?? group;

export async function getStaffIds(excludeUserId: string): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: {
      role: { in: ['moderator', 'admin', 'superAdmin'] },
      status: 'active',
      id: { not: excludeUserId },
    },
    select: { id: true },
  });
  return users.map(u => u.id);
}

export async function getDonorIdsByDivision(
  division: string | null,
  excludeUserIds: string[],
): Promise<string[]> {
  if (!division) return [];
  const donors = await prisma.donorProfile.findMany({
    where: {
      division,
      userId: { notIn: excludeUserIds },
      user: { status: 'active' },
    },
    select: { userId: true },
  });
  return donors.map(d => d.userId);
}
