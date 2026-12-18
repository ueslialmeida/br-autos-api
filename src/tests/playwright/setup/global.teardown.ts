import fs from 'node:fs/promises';

import { AUTH_STATE_FILE, TEST_RUN_PREFIX } from '../config/env';
import {
  cleanupOrphanedTestRecords,
  closeTestDbPool,
  deleteUsersByIds,
} from '../helpers/db.helper';
import type { TestAuthState } from './global.setup';

export default async function globalTeardown(): Promise<void> {
  try {
    const raw = await fs.readFile(AUTH_STATE_FILE, 'utf8').catch(() => null);
    if (raw) {
      const state = JSON.parse(raw) as TestAuthState;
      if (state.adminUser?.id) {
        await deleteUsersByIds([state.adminUser.id]);
      }
    }

    await cleanupOrphanedTestRecords(TEST_RUN_PREFIX);
    await fs.rm(AUTH_STATE_FILE, { force: true });
  } finally {
    await closeTestDbPool();
  }
}
