import { defineConfig } from '@playwright/test';

import { API_BASE_URL, TEST_PORT } from './src/tests/playwright/config/env';

export default defineConfig({
  testDir: './src/tests/playwright/specs',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  globalSetup: './src/tests/playwright/setup/global.setup.ts',
  globalTeardown: './src/tests/playwright/setup/global.teardown.ts',
  use: {
    baseURL: API_BASE_URL,
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
  },
  webServer: process.env.API_BASE_URL
    ? undefined
    : {
        command: 'npx tsx src/index.ts',
        url: `http://127.0.0.1:${TEST_PORT}/health`,
        reuseExistingServer: false,
        timeout: 30_000,
        env: {
          ...process.env,
          PORT: String(TEST_PORT),
          NODE_ENV: 'test',
        },
      },
});
