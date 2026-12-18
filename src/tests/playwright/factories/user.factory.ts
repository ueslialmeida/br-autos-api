import crypto from 'node:crypto';
import type { APIRequestContext } from '@playwright/test';

import type { TrackedResources } from '../helpers/db.helper';

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export function buildUserData(overrides: Partial<CreateUserPayload> = {}): CreateUserPayload {
  const unique = crypto.randomUUID().slice(0, 8);
  return {
    name: `PW User ${unique}`,
    email: `pw-test-user-${unique}@br-autos.test`,
    password: `PwPass!${unique}88`,
    ...overrides,
  };
}

export class UserFactory {
  constructor(
    private readonly request: APIRequestContext,
    private readonly tracked: TrackedResources,
  ) {}

  build(overrides: Partial<CreateUserPayload> = {}): CreateUserPayload {
    return buildUserData(overrides);
  }

  async create(overrides: Partial<CreateUserPayload> = {}): Promise<{
    payload: CreateUserPayload;
    user: UserResponse;
  }> {
    const payload = this.build(overrides);
    const response = await this.request.post('/api/v1/users', { data: payload });

    if (response.status() !== 201) {
      throw new Error(`UserFactory.create failed (${response.status()}): ${await response.text()}`);
    }

    const body = (await response.json()) as { status: string; data: UserResponse };
    this.tracked.userIds.push(body.data.id);

    return { payload, user: body.data };
  }
}
