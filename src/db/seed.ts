import { readFileSync } from 'node:fs';
import { Pool } from 'pg';

import { env } from '../config/env';

const runSeed = async () => {
  console.log('🌱 Running seed...');

  const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: 1,
  });

  try {
    await pool.query(readFileSync('./seeds/seed.sql', 'utf8'));
    console.log('✅ Seed completed successfully.');
  } catch (error) {
    console.error('❌ Error running seed:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

runSeed();
