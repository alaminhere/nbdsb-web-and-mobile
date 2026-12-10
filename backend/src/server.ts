import express from 'express';
import http, { Server } from 'http';
import { connectDb, prisma } from './db/db.js';
import config from './config/config.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import compression from 'compression';
import notFound from './middlewares/notFound.js';
import { errorConverter, errorHandler } from './middlewares/errorHandler.js';
import rootRoutes from './routes/root.routes.js';
import { initSocket } from './socket/socket.js';
const app = express();

if (config.env === 'production') {
  app.set('trust proxy', 1);
}

app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
    maxAge: config.env === 'production' ? 7200 : 10,
  }),
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
app.use(compression());

app.use('/api/v1', rootRoutes);

app.use(notFound);
app.use(errorConverter);
app.use(errorHandler);

let server: Server | undefined;

const port = config.port;
connectDb()
  .then(() => {
    server = http.createServer(app);
    initSocket(server);
    server.listen(port, () => {
      console.log(`Server is  running  :: http://localhost:${config.port}`);
      console.log(`API + socket on http://localhost:${config.port}`);
      console.log(`Environment :: ${config.env}`);
    });
  })
  .catch(error => {
    console.error(`Fail to connect to database : `, error);
    process.exit(1);
  });

const exitHandle = () => {
  if (server) {
    server.close(() => {
      console.log('server close');
      process.exit(1);
    });
  } else process.exit(1);
};

const unexpectedError = (error: unknown) => {
  console.log('unexpected Error : ', error);
  exitHandle();
};

process.on('uncaughtException', unexpectedError);
process.on('unhandledRejection', unexpectedError);

process.on('SIGTERM', () => {
  console.log('sigterm received');
  if (server) {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
});
