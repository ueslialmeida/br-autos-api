import crypto from 'node:crypto';
import type { APIRequestContext } from '@playwright/test';

import { TEST_RUN_PREFIX } from '../config/env';
import type { TrackedResources } from '../helpers/db.helper';
import { EngineFactory } from './engine.factory';
import { ManufacturerFactory } from './manufacturer.factory';

export interface CreateVehiclePayload {
  model: string;
  generation: number;
  manufacturerId: string;
  engineId: string;
  power: number;
  torque: number;
  layout: string;
  category: string;
  bodyType: string;
  manufacturingPeriodStart?: number | null;
  manufacturingPeriodEnd?: number | null;
  image?: string | null;
  description?: string | null;
}

export interface VehicleResponse extends CreateVehiclePayload {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export function buildVehicleData(
  manufacturerId: string,
  engineId: string,
  overrides: Partial<CreateVehiclePayload> = {},
): CreateVehiclePayload {
  const unique = crypto.randomUUID().slice(0, 8);
  return {
    model: `${TEST_RUN_PREFIX} Modelo ${unique}`,
    generation: 2,
    manufacturerId,
    engineId,
    power: 150,
    torque: 25.5,
    layout: 'Transversal dianteiro',
    category: 'Hatchback',
    bodyType: 'Hatch',
    manufacturingPeriodStart: 2020,
    manufacturingPeriodEnd: 2024,
    image: `https://example.test/vehicles/${unique}.jpg`,
    description: `Veículo de teste ${unique}`,
    ...overrides,
  };
}

export class VehicleFactory {
  constructor(
    private readonly request: APIRequestContext,
    private readonly tracked: TrackedResources,
    private readonly manufacturerFactory: ManufacturerFactory,
    private readonly engineFactory: EngineFactory,
  ) {}

  build(
    manufacturerId: string,
    engineId: string,
    overrides: Partial<CreateVehiclePayload> = {},
  ): CreateVehiclePayload {
    return buildVehicleData(manufacturerId, engineId, overrides);
  }

  async create(overrides: Partial<CreateVehiclePayload> = {}): Promise<VehicleResponse> {
    let manufacturerId = overrides.manufacturerId;
    if (!manufacturerId) {
      const manufacturer = await this.manufacturerFactory.create();
      manufacturerId = manufacturer.id;
    }

    let engineId = overrides.engineId;
    if (!engineId) {
      const engine = await this.engineFactory.create({ manufacturerId });
      engineId = engine.id;
    }

    const payload = this.build(manufacturerId, engineId, overrides);
    const response = await this.request.post('/api/v1/vehicles', { data: payload });

    if (response.status() !== 201) {
      throw new Error(
        `VehicleFactory.create failed (${response.status()}): ${await response.text()}`,
      );
    }

    const body = (await response.json()) as { status: string; data: VehicleResponse };
    this.tracked.vehicleIds.push(body.data.id);

    return body.data;
  }
}
