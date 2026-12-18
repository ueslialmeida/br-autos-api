import crypto from 'node:crypto';
import type { APIRequestContext } from '@playwright/test';

import { TEST_RUN_PREFIX } from '../config/env';
import type { TrackedResources } from '../helpers/db.helper';

export interface CreateManufacturerPayload {
  name: string;
}

export interface ManufacturerResponse {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export function buildManufacturerData(
  overrides: Partial<CreateManufacturerPayload> = {},
): CreateManufacturerPayload {
  const unique = crypto.randomUUID().slice(0, 8);
  return {
    name: `${TEST_RUN_PREFIX} Montadora ${unique}`,
    ...overrides,
  };
}

export class ManufacturerFactory {
  constructor(
    private readonly request: APIRequestContext,
    private readonly tracked: TrackedResources,
  ) {}

  build(overrides: Partial<CreateManufacturerPayload> = {}): CreateManufacturerPayload {
    return buildManufacturerData(overrides);
  }

  async create(overrides: Partial<CreateManufacturerPayload> = {}): Promise<ManufacturerResponse> {
    const payload = this.build(overrides);
    const response = await this.request.post('/api/v1/manufacturers', { data: payload });

    if (response.status() !== 201) {
      throw new Error(
        `ManufacturerFactory.create failed (${response.status()}): ${await response.text()}`,
      );
    }

    const body = (await response.json()) as { status: string; data: ManufacturerResponse };
    this.tracked.manufacturerIds.push(body.data.id);

    return body.data;
  }
}
