import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

import { appRelations } from '../db/relations';
import { env } from './env';
import logger from './logger';

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: 5_000,
});

// Without a listener, a dropped idle connection (e.g. Postgres restart) kills the process.
pool.on('error', (error) => {
  logger.error(`Idle database connection error: ${error.message}`, { stack: error.stack });
});

export const db = drizzle({
  client: pool,
  relations: appRelations,
});
