import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

import { env } from '../config/env';
import logger from '../config/logger';

const runMigrations = async () => {
  logger.info('🔄 Running migrations...');

  const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: 1,
  });

  const db = drizzle({
    client: pool,
  });

  try {
    await migrate(db, { migrationsFolder: './drizzle' });
    logger.info('✅ Migrations completed successfully.');
  } catch (error) {
    logger.error('❌ Error running migrations', { error: String(error) });
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

runMigrations();
