import crypto from 'node:crypto';
import fs from 'node:fs/promises';

import { AUTH_STATE_DIR, AUTH_STATE_FILE } from '../config/env';
import { checkDbConnection, closeTestDbPool, createDbUser } from '../helpers/db.helper';

export interface TestAuthState {
  adminUser: {
    id: string;
    name: string;
    email: string;
    password: string;
  };
  runId: string;
}

export default async function globalSetup(): Promise<void> {
  await checkDbConnection();

  const runId = crypto.randomUUID().slice(0, 8);
  const email = `pw-test-admin-${runId}@br-autos.test`;
  const password = `PwTest!${runId}99`;
  const name = `PW Test Admin ${runId}`;

  const createdUser = await createDbUser({ name, email, password });

  const state: TestAuthState = {
    adminUser: {
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email,
      password,
    },
    runId,
  };

  await fs.mkdir(AUTH_STATE_DIR, { recursive: true });
  await fs.writeFile(AUTH_STATE_FILE, JSON.stringify(state, null, 2), 'utf8');

  await closeTestDbPool();
}
