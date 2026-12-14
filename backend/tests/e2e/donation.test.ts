import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { io, type Socket } from 'socket.io-client';

import { prisma } from '../../src/db/db.js';

const BASE_URL = 'http://127.0.0.1:5000/api/v1';
const SOCKET_URL = 'http://127.0.0.1:5000';
const PASSWORD = 'Test@123456';

let socket: Socket | undefined;

const accounts = {
  donor: 'e2e.donor@nbdsb.test',
  requester: 'e2e.requester@nbdsb.test',
};

function waitForEvent<T>(event: string): Promise<T> {
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket is not connected'));
      return;
    }

    const timer = setTimeout(() => {
      reject(new Error(`${event} event timeout`));
    }, 10000);

    socket.once(event, (payload: T) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });
}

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

  assert.equal(response.status, 200, `Login failed: ${JSON.stringify(body)}`);

  assert.ok(body?.data?.token, 'JWT token missing');

  return body.data.token as string;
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

async function connectSocket(token: string) {
  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
    reconnection: false,
  });

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Socket connection timeout'));
    }, 10000);

    socket!.once('connect', () => {
      clearTimeout(timer);
      resolve();
    });

    socket!.once('connect_error', error => {
      clearTimeout(timer);
      reject(error);
    });
  });

  console.log('✓ Donor Socket.IO connected');
}

async function subscribeRoom(channel: 'donors' | 'donations') {
  assert.ok(socket?.connected, 'Socket is not connected');

  const response = await new Promise<{
    ok: boolean;
    room?: string;
    error?: string;
  }>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${channel} room subscription timeout`));
    }, 5000);

    socket!.emit(
      'room:subscribe',
      { channel },
      (result: { ok: boolean; room?: string; error?: string }) => {
        clearTimeout(timer);
        resolve(result);
      },
    );
  });

  assert.equal(
    response.ok,
    true,
    `${channel} subscription failed: ${JSON.stringify(response)}`,
  );

  console.log(`✓ ${channel} public room subscribed`);
}

after(async () => {
  socket?.disconnect();
  await prisma.$disconnect();
});

test('Donation E2E', async () => {
  // 1. Login

  const donorToken = await login(accounts.donor, 'e2e-donation-donor');

  const otherToken = await login(accounts.requester, 'e2e-donation-requester');

  // 2. Connect socket and subscribe rooms

  await connectSocket(donorToken);

  await subscribeRoom('donations');
  await subscribeRoom('donors');

  // 3. Fetch donor and donor profile

  const donor = await prisma.user.findUnique({
    where: { email: accounts.donor },
  });

  assert.ok(donor, 'Donor account not found');

  const donorProfile = await prisma.donorProfile.findUnique({
    where: { userId: donor.id },
    select: {
      id: true,
      donationCount: true,
      lastDonationDate: true,
    },
  });

  assert.ok(donorProfile, 'Donor profile not found');

  // Generate values that guarantee profile changes

  const nextDonationCount = (donorProfile.donationCount ?? 0) + 1;

  const nextDonationDate = new Date(
    Math.max(
      Date.now(),
      (donorProfile.lastDonationDate?.getTime() ?? 0) + 86400000,
    ),
  )
    .toISOString()
    .slice(0, 10);

  console.log('✓ Donor profile fetched');
  console.log('✓ Dynamic donation test data prepared');

  // 4. Create donation

  const createdEvent = waitForEvent<{ donationId: string }>('donation:created');

  const donorCreatedEvent = waitForEvent<{ donorId: string }>('donor:updated');

  const createResponse = await request('/donations', donorToken, 'POST', {
    donationDate: nextDonationDate,
    units: 1,
    donationCount: nextDonationCount,
    place: 'E2E Test Hospital',
    note: 'E2E donation test',
  });

  const createBody = await createResponse.json();

  assert.equal(
    createResponse.status,
    201,
    `Create failed: ${JSON.stringify(createBody)}`,
  );

  const donationId = createBody?.data?.donation?.id;

  assert.ok(donationId, 'Donation ID missing');

  const createdPayload = await createdEvent;

  assert.equal(createdPayload.donationId, donationId);

  const donorCreatedPayload = await donorCreatedEvent;

  assert.equal(donorCreatedPayload.donorId, donorProfile.id);
  console.log('✓ donation:created and donor:updated events received');

  // 5. Verify database

  const created = await prisma.donation.findUnique({
    where: { id: donationId },
  });

  assert.ok(created);
  assert.equal(created.donorId, donor.id);
  assert.equal(created.units, 1);
  assert.equal(created.donationCount, nextDonationCount);

  const syncedProfile = await prisma.donorProfile.findUnique({
    where: { userId: donor.id },
  });

  assert.equal(syncedProfile?.donationCount, nextDonationCount);

  console.log('✓ Donation and donor profile saved in database');

  // 6. Get my donations

  const myResponse = await request('/donations/me', donorToken);

  assert.equal(myResponse.status, 200);

  const myBody = await myResponse.json();

  assert.ok(
    myBody?.data?.donations?.some(
      (item: { id: string }) => item.id === donationId,
    ),
  );

  console.log('✓ My donations fetched');

  // 7. Other user cannot update

  const forbiddenUpdate = await request(
    `/donations/${donationId}`,
    otherToken,
    'PATCH',
    { note: 'Unauthorized update' },
  );

  assert.equal(forbiddenUpdate.status, 403);

  console.log('✓ Other user update blocked');

  // 8. Other user cannot delete

  const forbiddenDelete = await request(
    `/donations/${donationId}`,
    otherToken,
    'DELETE',
  );

  assert.equal(forbiddenDelete.status, 403);

  console.log('✓ Other user delete blocked');

  // 9. Owner updates

  const updatedEvent = waitForEvent<{ donationId: string }>('donation:updated');

  const donorUpdatedEvent = waitForEvent<{ donorId: string }>('donor:updated');

  const updateResponse = await request(
    `/donations/${donationId}`,
    donorToken,
    'PATCH',
    {
      note: 'E2E donation updated',
      units: 2,
      donationCount: nextDonationCount + 1,
    },
  );

  const updateBody = await updateResponse.json();

  assert.equal(
    updateResponse.status,
    200,
    `Update failed: ${JSON.stringify(updateBody)}`,
  );

  const updated = await prisma.donation.findUnique({
    where: { id: donationId },
  });

  assert.equal(updated?.note, 'E2E donation updated');
  assert.equal(updated?.units, 2);
  assert.equal(updated?.donationCount, nextDonationCount + 1);

  assert.equal((await updatedEvent).donationId, donationId);

  assert.equal((await donorUpdatedEvent).donorId, donorProfile.id);
  console.log(
    '✓ Owner update and donation:updated/donor:updated events verified',
  );

  // 10. Single donation

  const singleResponse = await request(`/donations/${donationId}`, donorToken);

  assert.equal(singleResponse.status, 200);

  console.log('✓ Single donation fetched');

  // 11. Owner deletes

  const deletedEvent = waitForEvent<{ donationId: string }>('donation:deleted');

  const deleteResponse = await request(
    `/donations/${donationId}`,
    donorToken,
    'DELETE',
  );

  const deleteBody = await deleteResponse.json();

  assert.equal(
    deleteResponse.status,
    200,
    `Delete failed: ${JSON.stringify(deleteBody)}`,
  );

  const deleted = await prisma.donation.findUnique({
    where: { id: donationId },
  });

  assert.equal(deleted, null);

  assert.equal((await deletedEvent).donationId, donationId);

  console.log('✓ Owner delete and donation:deleted event verified');
});
  const futureDate = new Date();
  futureDate.setUTCDate(futureDate.getUTCDate() + 1);
  const futureDonationDate = futureDate.toISOString().slice(0, 10);