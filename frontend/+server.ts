/* @fileoverview Frontend server main entry.

Sets up and starts the expressjs server for handling requests for the myProse application.
*/
import { initDatabase } from '#/server/data/mongo';
import { UniversalHttpHandler } from '#/server/http-handler.service';
import { addAdminUser } from '#/utils/auth';
import { I18N_CONFIG } from '#server/i18nMiddleware.ts';
import { initializeLTIProvider, LtiMiddleware } from '#server/lti';
import { telefuncHandler } from '#server/telefuncMiddleware.ts';
import vike, { toFetchHandler } from '@vikejs/express';
import { MongoStore } from 'connect-mongo';
import cors from 'cors';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import i18n from 'i18next';
import { handle, LanguageDetector } from 'i18next-http-middleware';
import { type Server } from 'vike/types';
import { handleError } from './src/lib/ProblemDetails';
import { logger } from './src/server/logger';
import {
  LTI_HOSTNAME,
  MONGO_CLIENT,
  ONTOPIC_URL,
  PORT,
  SESSION_KEY,
} from './src/server/settings';
import { watchSettings } from '#/server/getSettings.ts';

async function getHandler() {
  const terminationSignals = ['SIGINT', 'SIGTERM'] as const;
  // Remove any existing listeners for SIGINT and SIGTERM to avoid duplicate handling on hot reloads.
  terminationSignals.forEach((signal) => {
    process.removeAllListeners(signal);
  });

  logger.info(`OnTopic backend url: ${ONTOPIC_URL.toString()}`);
  const shutdownDb = await initDatabase();
  const shutdownSettings = await watchSettings();
  const httpHandler = new UniversalHttpHandler();
  const app = express();
  app.set('trust proxy', 1); // needed to work behind a reverse proxy
  app.use(helmet({ frameguard: false, contentSecurityPolicy: false }));
  const corsMiddleware = cors({
    origin: LTI_HOSTNAME.toString() || true,
    credentials: true,
  });
  app.use(corsMiddleware);
  app.options('*splat', corsMiddleware);
  const sessionMiddleware = session({
    cookie: { secure: 'auto' },
    resave: false,
    saveUninitialized: false,
    secret: SESSION_KEY,
    store: MongoStore.create({ mongoUrl: MONGO_CLIENT }),
  });
  app.use(sessionMiddleware); // add session middleware to the express app
  const provider = await initializeLTIProvider(httpHandler);
  vike(app, [
    LtiMiddleware(provider),
    telefuncHandler(provider),
    ...httpHandler.routes,
  ]);

  // Configure i18n middleware
  i18n.use(LanguageDetector).init(I18N_CONFIG);
  app.use(handle(i18n));

  // Global error handler/formatter
  app.use(handleError);

  await addAdminUser();

  const gracefulShutdown = async () => {
    shutdownSettings();
    await shutdownDb();
    logger.info('Server shutting down gracefully.');
    process.exit(0);
  };

  terminationSignals.forEach((signal) => process.on(signal, gracefulShutdown));

  return app;
}

export default {
  fetch: toFetchHandler(await getHandler()),
  prod: {
    port: PORT,
    onReady(server) {
      const address = server.url;
      logger.info(`Server ready on ${server.url}`, {
        address,
        status: 'ready',
      });
    },
  },
  // onCreate: async (server: HttpServer) => {
  //   // const shutdownDatabase = await initDatabase();
  //   logger.info('Database service initialized, ok to start listening ...', {
  //     status: 'db_ready',
  //   });
  //   // Initialize and watch prompts
  //   const shutdownPrompts = await initPrompts();
  //   // watch interface settings file
  //   const shutdownSettings = await watchSettings();

  //   const shutdown = () => {
  //     server.close(async () => {
  //       logger.info('HTTP server closed.', { status: 'closed' });
  //       // If you have database connections, close them here
  //       // await shutdownDatabase();
  //       await shutdownPrompts();
  //       shutdownSettings();
  //       logger.info('Shutdown complete, exiting process.', {
  //         status: 'shutdown_complete',
  //       });
  //       process.exit(0);
  //     });
  //   };
  //   // Handle termination signals for graceful shutdown
  //   ['SIGTERM', 'SIGINT'].forEach((signal) => process.on(signal, shutdown));
  // }
} as Server;
