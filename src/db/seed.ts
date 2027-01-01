import { readFileSync } from 'node:fs';
import { Pool } from 'pg';

import { env } from '../config/env';
import logger from '../config/logger';

const runSeed = async () => {
  logger.info('🌱 Running seed...');

  const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: 1,
  });

  try {
    await pool.query(readFileSync('./seeds/seed.sql', 'utf8'));
    logger.info('✅ Seed completed successfully.');
  } catch (error) {
    logger.error('❌ Error running seed', { error: String(error) });
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

runSeed();
