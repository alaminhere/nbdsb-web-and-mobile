import { prisma } from '../src/db/db.js';
import { hashPassword } from '../src/helpers/password.js';

const TEST_PASSWORD = 'Test@123456';

const accounts = [
  {
    name: 'E2E Requester',
    email: 'e2e.requester@nbdsb.test',
    role: 'user' as const,
  },
  {
    name: 'E2E Moderator',
    email: 'e2e.moderator@nbdsb.test',
    role: 'moderator' as const,
  },
  {
    name: 'E2E Donor',
    email: 'e2e.donor@nbdsb.test',
    role: 'user' as const,
  },
  {
    name: 'E2E Admin',
    email: 'e2e.admin@nbdsb.test',
    role: 'admin' as const,
  },
  {
    name: 'E2E Super Admin',
    email: 'e2e.superadmin@nbdsb.test',
    role: 'superAdmin' as const,
  },
];

async function main() {
  const passwordHash = await hashPassword(TEST_PASSWORD);

  for (const account of accounts) {
    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {
        name: account.name,
        role: account.role,
        status: 'active',
        passwordHash,
      },
      create: {
        ...account,
        passwordHash,
      },
    });

    const deviceId = `e2e-device-${account.role}-${account.email}`;

    await prisma.session.upsert({
      where: {
        userId_deviceId: {
          userId: user.id,
          deviceId,
        },
      },
      update: {
        revokedAt: null,
        clientType: 'web',
      },
      create: {
        userId: user.id,
        deviceId,
        clientType: 'web',
        deviceName: 'E2E Test Device',
      },
    });

    if (account.email === 'e2e.donor@nbdsb.test') {
      await prisma.donorProfile.upsert({
        where: { userId: user.id },
        update: {
          bloodGroup: 'A_POS',
          division: 'Dhaka',
          district: 'Dhaka',
          isAvailable: true,
        },
        create: {
          userId: user.id,
          bloodGroup: 'A_POS',
          division: 'Dhaka',
          district: 'Dhaka',
          isAvailable: true,
        },
      });
    }

    console.log(`Created/updated: ${account.email} (${user.id})`);
  }

  console.log('\nE2E seed completed.');
  console.log(`Test password: ${TEST_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error('E2E seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
