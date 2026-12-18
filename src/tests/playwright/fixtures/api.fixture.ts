import fs from 'node:fs/promises';
import { test as base, request as pwRequest, type APIRequestContext } from '@playwright/test';

import { API_BASE_URL, AUTH_STATE_FILE, getJwtSecret } from '../config/env';
import {
  EngineFactory,
  ManufacturerFactory,
  UserFactory,
  VehicleFactory,
} from '../factories/index';
import { cleanupTrackedResources, type TrackedResources } from '../helpers/db.helper';
import { LocalHttpMockServer } from '../mocks/http-server.mock';
import { createJwtMocks, type JwtMockHelpers } from '../mocks/jwt.mock';
import type { TestAuthState } from '../setup/global.setup';

export interface WorkerAuthContext {
  accessToken: string;
  tokenType: 'Bearer';
  adminUser: TestAuthState['adminUser'];
}

export interface ApiFixtures {
  publicApi: APIRequestContext;
  authApi: APIRequestContext;
  trackedResources: TrackedResources;
  factories: {
    users: UserFactory;
    manufacturers: ManufacturerFactory;
    engines: EngineFactory;
    vehicles: VehicleFactory;
  };
  jwtMock: JwtMockHelpers;
  mockServer: LocalHttpMockServer;
}

export interface WorkerFixtures {
  workerAuth: WorkerAuthContext;
}

export const test = base.extend<ApiFixtures, WorkerFixtures>({
  workerAuth: [
    async ({}, use) => {
      const raw = await fs.readFile(AUTH_STATE_FILE, 'utf8');
      const state = JSON.parse(raw) as TestAuthState;

      const loginContext = await pwRequest.newContext({
        baseURL: API_BASE_URL,
        extraHTTPHeaders: { Accept: 'application/json' },
      });

      try {
        const response = await loginContext.post('/api/v1/auth/login', {
          data: {
            email: state.adminUser.email,
            password: state.adminUser.password,
          },
        });

        if (response.status() !== 200) {
          throw new Error(
            `Worker auth login failed (${response.status()}): ${await response.text()}`,
          );
        }

        const body = (await response.json()) as {
          status: string;
          data: { accessToken: string; tokenType: 'Bearer' };
        };

        await use({
          accessToken: body.data.accessToken,
          tokenType: body.data.tokenType,
          adminUser: state.adminUser,
        });
      } finally {
        await loginContext.dispose();
      }
    },
    { scope: 'worker' },
  ],

  publicApi: async ({}, use) => {
    const context = await pwRequest.newContext({
      baseURL: API_BASE_URL,
      extraHTTPHeaders: {
        Accept: 'application/json',
      },
    });

    try {
      await use(context);
    } finally {
      await context.dispose();
    }
  },

  authApi: async ({ workerAuth }, use) => {
    const context = await pwRequest.newContext({
      baseURL: API_BASE_URL,
      extraHTTPHeaders: {
        Accept: 'application/json',
        Authorization: `Bearer ${workerAuth.accessToken}`,
      },
    });

    try {
      await use(context);
    } finally {
      await context.dispose();
    }
  },

  trackedResources: async ({}, use) => {
    const tracked: TrackedResources = {
      vehicleIds: [],
      engineIds: [],
      manufacturerIds: [],
      userIds: [],
    };

    try {
      await use(tracked);
    } finally {
      await cleanupTrackedResources(tracked);
    }
  },

  factories: async ({ authApi, trackedResources }, use) => {
    const users = new UserFactory(authApi, trackedResources);
    const manufacturers = new ManufacturerFactory(authApi, trackedResources);
    const engines = new EngineFactory(authApi, trackedResources, manufacturers);
    const vehicles = new VehicleFactory(authApi, trackedResources, manufacturers, engines);

    await use({ users, manufacturers, engines, vehicles });
  },

  jwtMock: async ({}, use) => {
    await use(createJwtMocks(getJwtSecret()));
  },

  mockServer: async ({}, use) => {
    const server = new LocalHttpMockServer();
    try {
      await use(server);
    } finally {
      await server.stop();
    }
  },
});

export { expect } from '@playwright/test';
