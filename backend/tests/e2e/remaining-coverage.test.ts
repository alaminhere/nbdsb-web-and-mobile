import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { io, type Socket } from 'socket.io-client';

import { prisma } from '../../src/db/db.js';
import config from '../../src/config/config.js';
import { hashPassword } from '../../src/helpers/password.js';

const BASE_URL = 'http://127.0.0.1:5000/api/v1';
const SOCKET_URL = 'http://127.0.0.1:5000';
const PASSWORD = 'Test@123456';
const ADMIN_EMAIL = 'e2e.admin@nbdsb.test';
const SUPERADMIN_EMAIL = 'e2e.superadmin@nbdsb.test';
const REQUESTER_EMAIL = 'e2e.requester@nbdsb.test';

const sockets: Socket[] = [];
const createdUserIds: string[] = [];

function uniqueEmail(label: string) {
  return `e2e.${label}.${Date.now()}.${Math.random().toString(36).slice(2, 7)}@nbdsb.test`;
}

async function createUser(label: string, role: 'user' | 'admin' = 'user') {
  const user = await prisma.user.create({
    data: {
      name: `E2E ${label}`,
      email: uniqueEmail(label.toLowerCase().replace(/[^a-z]/g, '')),
      passwordHash: await hashPassword(PASSWORD),
      role,
      status: 'active',
    },
  });
  createdUserIds.push(user.id);
  const session = await prisma.session.create({
    data: {
      userId: user.id,
      deviceId: `e2e-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      clientType: 'mobile',
    },
  });
  const token = jwt.sign(
    { userId: user.id, sessionId: session.id },
    config.jwt.secret,
    { expiresIn: '1h' },
  );
  return { user, session, token };
}

async function getSeededToken(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      role: true,
      sessions: { where: { revokedAt: null }, take: 1 },
    },
  });
  assert.ok(user, `Seed account missing: ${email}`);
  let session = user.sessions[0];
  if (!session) {
    session = await prisma.session.create({
      data: {
        userId: user.id,
        deviceId: `e2e-remaining-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        clientType: 'mobile',
      },
    });
  }
  console.log('E2E SuperAdmin role:', user.role);
  return {
    userId: user.id,
    token: jwt.sign(
      { userId: user.id, sessionId: session.id },
      config.jwt.secret,
      { expiresIn: '1h' },
    ),
  };
}

async function connectSocket(token: string) {
  const socket = io(SOCKET_URL, {
    auth: { token },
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
  return socket;
}

async function subscribe(
  socket: Socket,
  channel: 'donors' | 'blood-requests' | 'donations' | 'campaigns',
) {
  const result = await new Promise<{ ok: boolean; error?: string }>(
    (resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error(`${channel} subscription timeout`)),
        5000,
      );
      socket.emit(
        'room:subscribe',
        { channel },
        (response: { ok: boolean; error?: string }) => {
          clearTimeout(timer);
          resolve(response);
        },
      );
    },
  );
  assert.equal(
    result.ok,
    true,
    `${channel} subscription failed: ${result.error ?? ''}`,
  );
}

function waitForEvent<T>(socket: Socket, event: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`${event} event timeout`)),
      10000,
    );
    socket.once(event, (payload: T) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });
}

async function request(
  path: string,
  token: string,
  method = 'GET',
  body?: unknown,
) {
  return fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

async function cleanupUser(userId: string) {
  // Cleanup is restricted to users created by this test file.
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });
  if (!user) return;
  const conversations = await prisma.conversation.findMany({
    where: { OR: [{ userOneId: userId }, { userTwoId: userId }] },
    select: { id: true },
  });
  const conversationIds = conversations.map(item => item.id);
  const donations = await prisma.donation.findMany({
    where: { donorId: userId },
    select: { id: true },
  });
  const donationIds = donations.map(item => item.id);
  await prisma.$transaction([
    prisma.donationLike.deleteMany({
      where: { OR: [{ userId }, { donationId: { in: donationIds } }] },
    }),
    prisma.donation.deleteMany({ where: { donorId: userId } }),
    prisma.bloodRequest.deleteMany({ where: { requesterId: userId } }),
    prisma.message.deleteMany({
      where: {
        OR: [{ senderId: userId }, { conversationId: { in: conversationIds } }],
      },
    }),
    prisma.conversation.deleteMany({ where: { id: { in: conversationIds } } }),
    prisma.campaign.deleteMany({ where: { authorId: userId } }),
    prisma.notification.deleteMany({ where: { userId } }),
    prisma.session.deleteMany({ where: { userId } }),
    prisma.authCode.deleteMany({ where: { userId } }),
    prisma.authAccount.deleteMany({ where: { userId } }),
    prisma.donorProfile.deleteMany({ where: { userId } }),
    prisma.user.delete({ where: { id: userId } }),
  ]);
}

after(async () => {
  for (const socket of sockets) socket.disconnect();
  for (const userId of createdUserIds) {
    try {
      await cleanupUser(userId);
    } catch (error) {
      console.error(`E2E cleanup failed for ${userId}:`, error);
    }
  }
  await prisma.$disconnect();
});

test('Profile + Donor lifecycle events E2E', async () => {
  const { user, token } = await createUser('Profile Donor');
  const socket = await connectSocket(token);

  const donorCreateEvent = waitForEvent<{ donorId: string }>(
    socket,
    'donor:created',
  );
  const createDonorResponse = await request(
    '/users/me/donor-profile',
    token,
    'POST',
    {
      bloodGroup: 'A_POS',
      division: 'Dhaka',
      district: 'Dhaka',
      isAvailable: true,
    },
  );
  const createDonorBody = await createDonorResponse.json();
  assert.equal(
    createDonorResponse.status,
    201,
    JSON.stringify(createDonorBody),
  );
  const donorId = createDonorBody?.data?.id ?? createDonorBody?.data?.donor?.id;
  assert.ok(
    donorId,
    `Donor profile ID missing: ${JSON.stringify(createDonorBody)}`,
  );
  assert.equal((await donorCreateEvent).donorId, donorId);

  const profileEvent = waitForEvent<{ userId: string }>(
    socket,
    'profile:updated',
  );
  const donorUpdatedEvent = waitForEvent<{ donorId: string }>(
    socket,
    'donor:updated',
  );
  const profileResponse = await request('/users/me/profile', token, 'PATCH', {
    name: 'E2E Profile Updated',
  });
  assert.equal(profileResponse.status, 200, await profileResponse.text());
  assert.equal((await profileEvent).userId, user.id);
  assert.equal(
    (await donorUpdatedEvent).donorId,
    donorId,
    'profile update must emit DonorProfile.id, not User.id',
  );

  const donorUpdateEvent = waitForEvent<{ donorId: string }>(
    socket,
    'donor:updated',
  );
  const updateDonorResponse = await request(
    '/users/me/donor-profile',
    token,
    'PATCH',
    { about: 'E2E donor profile update' },
  );
  assert.equal(
    updateDonorResponse.status,
    200,
    await updateDonorResponse.text(),
  );
  assert.equal((await donorUpdateEvent).donorId, donorId);
  assert.equal(
    (await prisma.donorProfile.findUnique({ where: { id: donorId } }))?.about,
    'E2E donor profile update',
  );
  console.log('✓ profile:updated, donor:created and donor:updated verified');
});

test('Admin user update emits user:updated E2E', async () => {
  const admin = await getSeededToken(ADMIN_EMAIL);
  const { user: target, token } = await createUser('Admin Update Target');
  const targetSocket = await connectSocket(token);
  const updatedEvent = waitForEvent<{ userId: string }>(
    targetSocket,
    'user:updated',
  );
  const response = await request(
    `/admin/users/${target.id}`,
    admin.token,
    'PATCH',
    {
      status: 'active',
      role: 'user',
    },
  );
  assert.equal(response.status, 200, await response.text());
  assert.equal((await updatedEvent).userId, target.id);
  const saved = await prisma.user.findUnique({
    where: { id: target.id },
    select: { status: true, role: true },
  });
  assert.deepEqual(saved, { status: 'active', role: 'user' });
  console.log('✓ user:updated emitted and user record verified');
});

test('Self account deletion emits profile:deleted E2E', async () => {
  const { user, token } = await createUser('Self Delete');
  const socket = await connectSocket(token);
  const deletedEvent = waitForEvent<{ userId: string }>(
    socket,
    'profile:deleted',
  );
  const response = await request('/users/me', token, 'DELETE', {
    password: PASSWORD,
  });
  assert.equal(response.status, 200, await response.text());
  assert.equal((await deletedEvent).userId, user.id);
  assert.equal(await prisma.user.findUnique({ where: { id: user.id } }), null);
  console.log('✓ profile:deleted emitted and account removed');
});

test('Admin donation + blood request operations E2E', async () => {
  const admin = await getSeededToken(ADMIN_EMAIL);
  const requester = await prisma.user.findUnique({
    where: { email: REQUESTER_EMAIL },
    select: { id: true },
  });
  const donor = await prisma.user.findUnique({
    where: { email: 'e2e.donor@nbdsb.test' },
    select: { id: true },
  });
  assert.ok(requester, 'Seed requester missing');
  assert.ok(donor, 'Seed donor missing');
  const socket = await connectSocket(admin.token);
  await subscribe(socket, 'donations');
  await subscribe(socket, 'blood-requests');

  const donation = await prisma.donation.create({
    data: {
      donorId: donor.id,
      donationDate: new Date('2026-12-01T00:00:00.000Z'),
      units: 1,
      donationCount: 1,
      note: 'E2E admin donation original',
    },
  });
  const requestRecord = await prisma.bloodRequest.create({
    data: {
      requesterId: requester.id,
      patientName: 'E2E Admin Patient',
      bloodGroup: 'A_POS',
      unitsNeeded: 1,
      hospitalName: 'E2E Test Hospital',
      division: 'Dhaka',
      district: 'Dhaka',
      contactPhone: '01700000000',
      urgency: 'normal',
      status: 'pending',
    },
  });

  try {
    const donationUpdated = waitForEvent<{ donationId: string }>(
      socket,
      'donation:updated',
    );
    const donationPatch = await request(
      `/admin/donations/${donation.id}`,
      admin.token,
      'PATCH',
      { note: 'E2E admin donation updated' },
    );
    assert.equal(donationPatch.status, 200, await donationPatch.text());
    assert.equal((await donationUpdated).donationId, donation.id);
    assert.equal(
      (await prisma.donation.findUnique({ where: { id: donation.id } }))?.note,
      'E2E admin donation updated',
    );

    const donationDeleted = waitForEvent<{ donationId: string }>(
      socket,
      'donation:deleted',
    );
    const donationDelete = await request(
      `/admin/donations/${donation.id}`,
      admin.token,
      'DELETE',
    );
    assert.equal(donationDelete.status, 200, await donationDelete.text());
    assert.equal((await donationDeleted).donationId, donation.id);
    assert.equal(
      await prisma.donation.findUnique({ where: { id: donation.id } }),
      null,
    );

    const requestUpdated = waitForEvent<{ requestId: string }>(
      socket,
      'blood-request:updated',
    );
    const requestPatch = await request(
      `/admin/blood-requests/${requestRecord.id}`,
      admin.token,
      'PATCH',
      { patientName: 'E2E Admin Patient Updated' },
    );
    assert.equal(requestPatch.status, 200, await requestPatch.text());
    assert.equal((await requestUpdated).requestId, requestRecord.id);
    assert.equal(
      (
        await prisma.bloodRequest.findUnique({
          where: { id: requestRecord.id },
        })
      )?.patientName,
      'E2E Admin Patient Updated',
    );

    const requestDeleted = waitForEvent<{ requestId: string }>(
      socket,
      'blood-request:deleted',
    );
    const requestDelete = await request(
      `/admin/blood-requests/${requestRecord.id}`,
      admin.token,
      'DELETE',
    );
    assert.equal(requestDelete.status, 200, await requestDelete.text());
    assert.equal((await requestDeleted).requestId, requestRecord.id);
    assert.equal(
      await prisma.bloodRequest.findUnique({ where: { id: requestRecord.id } }),
      null,
    );
    console.log(
      '✓ Admin donation and blood-request update/delete events verified',
    );
  } finally {
    await prisma.donation.deleteMany({ where: { id: donation.id } });
    await prisma.bloodRequest.deleteMany({ where: { id: requestRecord.id } });
  }
});

test('Admin user deletion cascade events E2E', async () => {
  const admin = await getSeededToken(SUPERADMIN_EMAIL);
  const { user: target, token: targetToken } =
    await createUser('Cascade Target');
  const peer = await prisma.user.findUnique({
    where: { email: REQUESTER_EMAIL },
    select: { id: true },
  });
  assert.ok(peer, 'Seed requester missing');

  const donorProfile = await prisma.donorProfile.create({
    data: {
      userId: target.id,
      bloodGroup: 'B_POS',
      division: 'Dhaka',
      district: 'Dhaka',
    },
  });
  const bloodRequest = await prisma.bloodRequest.create({
    data: {
      requesterId: target.id,
      patientName: 'E2E Cascade Patient',
      bloodGroup: 'B_POS',
      unitsNeeded: 1,
      hospitalName: 'E2E Cascade Hospital',
      division: 'Dhaka',
      district: 'Dhaka',
      contactPhone: '01700000001',
      urgency: 'normal',
    },
  });
  const donation = await prisma.donation.create({
    data: {
      donorId: target.id,
      donationDate: new Date('2026-12-02T00:00:00.000Z'),
      units: 1,
      donationCount: 1,
    },
  });
  const conversation = await prisma.conversation.create({
    data: { userOneId: target.id, userTwoId: peer.id },
  });
  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      senderId: target.id,
      content: 'E2E cascade message',
    },
  });
  const campaign = await prisma.campaign.create({
    data: {
      authorId: target.id,
      title: `E2E Cascade Campaign ${Date.now()}`,
      slug: `e2e-cascade-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      content: 'E2E cascade campaign content',
    },
  });

  const adminSocket = await connectSocket(admin.token);
  const targetSocket = await connectSocket(targetToken);
  await subscribe(adminSocket, 'donors');
  await subscribe(adminSocket, 'blood-requests');
  await subscribe(adminSocket, 'donations');
  await subscribe(adminSocket, 'campaigns');
  await subscribe(targetSocket, 'blood-requests');
  await subscribe(targetSocket, 'donations');
  await subscribe(targetSocket, 'campaigns');

  const userDeleted = waitForEvent<{ userId: string }>(
    targetSocket,
    'user:deleted',
  );
  const donorDeleted = waitForEvent<{ donorId: string }>(
    adminSocket,
    'donor:deleted',
  );
  const conversationDeleted = waitForEvent<{ conversationId: string }>(
    targetSocket,
    'conversation:deleted',
  );
  const bloodRequestDeleted = waitForEvent<{ requestId: string }>(
    adminSocket,
    'blood-request:deleted',
  );
  const donationDeleted = waitForEvent<{ donationId: string }>(
    adminSocket,
    'donation:deleted',
  );
  const campaignDeleted = waitForEvent<{ campaignId: string }>(
    adminSocket,
    'campaign:deleted',
  );

  const response = await request(
    `/admin/users/${target.id}`,
    admin.token,
    'DELETE',
  );
  assert.equal(response.status, 200, await response.text());
  assert.equal((await userDeleted).userId, target.id);
  assert.equal((await donorDeleted).donorId, donorProfile.id);
  assert.equal((await conversationDeleted).conversationId, conversation.id);
  assert.equal((await bloodRequestDeleted).requestId, bloodRequest.id);
  assert.equal((await donationDeleted).donationId, donation.id);
  assert.equal((await campaignDeleted).campaignId, campaign.id);

  assert.equal(
    await prisma.user.findUnique({ where: { id: target.id } }),
    null,
  );
  assert.equal(
    await prisma.donorProfile.findUnique({ where: { id: donorProfile.id } }),
    null,
  );
  assert.equal(
    await prisma.bloodRequest.findUnique({ where: { id: bloodRequest.id } }),
    null,
  );
  assert.equal(
    await prisma.donation.findUnique({ where: { id: donation.id } }),
    null,
  );
  assert.equal(
    await prisma.conversation.findUnique({ where: { id: conversation.id } }),
    null,
  );
  assert.equal(
    await prisma.campaign.findUnique({ where: { id: campaign.id } }),
    null,
  );
  console.log(
    '✓ User, donor, conversation, blood-request, donation and campaign cascade events verified',
  );
});
test('Admin cannot escalate user to admin or superAdmin E2E', async () => {
  const admin = await getSeededToken(ADMIN_EMAIL);
  const target = await createUser('Role Escalation');

  for (const role of ['admin', 'superAdmin']) {
    const response = await request(
      `/admin/users/${target.user.id}`,
      admin.token,
      'PATCH',
      { role, status: 'active' },
    );

    assert.equal(response.status, 403, `Unexpectedly assigned ${role}`);

    const unchanged = await prisma.user.findUniqueOrThrow({
      where: { id: target.user.id },
      select: { role: true },
    });

    assert.equal(unchanged.role, 'user');
  }
});
