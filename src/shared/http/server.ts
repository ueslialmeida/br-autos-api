import { db } from '@config/database';
import { env } from '@config/env';
import logger from '@config/logger';

import app from './app';

const SHUTDOWN_TIMEOUT_MS = 10_000;

const server = app.listen(env.PORT, (error) => {
  if (error) {
    logger.error(`Failed to start server: ${error.message}`, { stack: error.stack });
    process.exit(1);
  }
  logger.info(`Server is running on port ${env.PORT}`);
});

// Docker sends SIGTERM on stop/redeploy: finish in-flight requests, then close the pool.
const shutdown = (signal: NodeJS.Signals) => {
  logger.info(`${signal} received, shutting down`);

  setTimeout(() => {
    logger.error('Shutdown timed out, forcing exit');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS).unref();

  server.close(async () => {
    try {
      await db.$client.end();
      logger.info('Shutdown complete');
      process.exit(0);
    } catch (error) {
      logger.error(`Error closing database pool: ${String(error)}`);
      process.exit(1);
    }
  });
};

process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
