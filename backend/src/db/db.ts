import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';
import config from '../config/config.js';

const adapter = new PrismaMariaDb({
  user: config.database.user,
  host: config.database.host,
  password: config.database.password,
  database: config.database.database,
  port: config.database.port,
  allowPublicKeyRetrieval: true,
});

export const prisma = new PrismaClient({ adapter });
export const connectDb = async () => {
  console.log('db connected : port', config.database.port);
  await prisma.$queryRaw`SELECT 1`;
  console.log('Database query successful');
};
