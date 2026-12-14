import { test, after } from 'node:test';
import assert from 'node:assert/strict';

import { prisma } from '../../src/db/db.js';

const BASE_URL = 'http://127.0.0.1:5000/api/v1';
const PASSWORD = 'Test@123456';

const accounts = {
  user: 'e2e.requester@nbdsb.test',
  moderator: 'e2e.moderator@nbdsb.test',
  admin: 'e2e.admin@nbdsb.test',
  superAdmin: 'e2e.superadmin@nbdsb.test',
};

const deviceIds = {
  user: 'e2e-rbac-user',
  moderator: 'e2e-rbac-moderator',
  admin: 'e2e-rbac-admin',
  superAdmin: 'e2e-rbac-superadmin',
};

async function login(role: keyof typeof accounts): Promise<string> {
  const response = await fetch(`${BASE_URL}/auth/signin`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-client-type': 'mobile',
      'x-device-id': deviceIds[role],
    },
    body: JSON.stringify({
      identifier: accounts[role],
      password: PASSWORD,
    }),
  });

  const body = await response.json();

  assert.equal(
    response.status,
    200,
    `${role} login failed: ${JSON.stringify(body)}`,
  );

  const token = body?.data?.token;

  assert.ok(token, `${role} JWT missing`);

  return token;
}

async function get(path: string, token: string): Promise<Response> {
  return fetch(`${BASE_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

after(async () => {
  await prisma.$disconnect();
});

test('Role-Based Permission E2E', async () => {
  const tokens = {
    user: await login('user'),
    moderator: await login('moderator'),
    admin: await login('admin'),
    superAdmin: await login('superAdmin'),
  };

  // Normal user
  assert.equal((await get('/admin/users', tokens.user)).status, 403);

  assert.equal((await get('/admin/blood-requests', tokens.user)).status, 403);

  console.log('✓ Normal user permissions blocked');

  // Moderator
  assert.equal(
    (await get('/admin/blood-requests', tokens.moderator)).status,
    200,
  );

  assert.equal((await get('/admin/users', tokens.moderator)).status, 403);

  console.log('✓ Moderator permissions verified');

  // Admin
  assert.equal((await get('/admin/users', tokens.admin)).status, 200);

  assert.equal((await get('/admin/blood-requests', tokens.admin)).status, 200);

  console.log('✓ Admin permissions verified');

  // SuperAdmin
  assert.equal((await get('/admin/users', tokens.superAdmin)).status, 200);

  assert.equal(
    (await get('/admin/blood-requests', tokens.superAdmin)).status,
    200,
  );

  console.log('✓ SuperAdmin permissions verified');
});
