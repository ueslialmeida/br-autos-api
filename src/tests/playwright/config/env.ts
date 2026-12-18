import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export const TEST_PORT = Number(process.env.PLAYWRIGHT_PORT || process.env.TEST_PORT || 3334);
export const API_BASE_URL = process.env.API_BASE_URL || `http://127.0.0.1:${TEST_PORT}`;

export const AUTH_STATE_DIR = path.resolve(process.cwd(), 'src/tests/playwright/.auth');
export const AUTH_STATE_FILE = path.join(AUTH_STATE_DIR, 'test-state.json');

export const TEST_RUN_PREFIX = '[PW-TEST]';

export function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL must be defined in environment or .env to run integration tests');
  }
  return url;
}

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET must be defined in environment or .env to run integration tests');
  }
  return secret;
}
