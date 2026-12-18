import crypto from 'node:crypto';
import type { APIRequestContext } from '@playwright/test';

import { TEST_RUN_PREFIX } from '../config/env';
import type { TrackedResources } from '../helpers/db.helper';
import { ManufacturerFactory } from './manufacturer.factory';

export interface CreateEnginePayload {
  code: string;
  displacement: number;
  fuelType: string;
  valves: number;
  cylinders: number;
  synchronism: string;
  aspiration: string;
  manufacturerId: string;
}

export interface EngineResponse extends CreateEnginePayload {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export function buildEngineData(
  manufacturerId: string,
  overrides: Partial<CreateEnginePayload> = {},
): CreateEnginePayload {
  const unique = crypto.randomUUID().slice(0, 8);
  return {
    code: `${TEST_RUN_PREFIX}-ENG-${unique}`,
    displacement: 1.4,
    fuelType: 'Flex',
    valves: 16,
    cylinders: 4,
    synchronism: 'Correia dentada',
    aspiration: 'Turboalimentado',
    manufacturerId,
    ...overrides,
  };
}

export class EngineFactory {
  constructor(
    private readonly request: APIRequestContext,
    private readonly tracked: TrackedResources,
    private readonly manufacturerFactory: ManufacturerFactory,
  ) {}

  build(manufacturerId: string, overrides: Partial<CreateEnginePayload> = {}): CreateEnginePayload {
    return buildEngineData(manufacturerId, overrides);
  }

  async create(overrides: Partial<CreateEnginePayload> = {}): Promise<EngineResponse> {
    let manufacturerId = overrides.manufacturerId;
    if (!manufacturerId) {
      const manufacturer = await this.manufacturerFactory.create();
      manufacturerId = manufacturer.id;
    }

    const payload = this.build(manufacturerId, overrides);
    const response = await this.request.post('/api/v1/engines', { data: payload });

    if (response.status() !== 201) {
      throw new Error(
        `EngineFactory.create failed (${response.status()}): ${await response.text()}`,
      );
    }

    const body = (await response.json()) as { status: string; data: EngineResponse };
    this.tracked.engineIds.push(body.data.id);

    return body.data;
  }
}
