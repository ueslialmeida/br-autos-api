import crypto from 'node:crypto';

import { buildEngineData, type EngineResponse } from '../factories/index';
import { expect, test } from '../fixtures/api.fixture';
import {
  expectAppError,
  expectPaginationMeta,
  expectValidationError,
  expectValidUuid,
  type PaginationMeta,
} from '../helpers/assertions.helper';

test.describe('Engines Module (/api/v1/engines)', () => {
  test('CRUD lifecycle: create, read, update, and delete', async ({
    publicApi,
    authApi,
    factories,
  }) => {
    const manufacturer = await factories.manufacturers.create();
    const created = await factories.engines.create({
      manufacturerId: manufacturer.id,
      displacement: 2.0,
      fuelType: 'Gasolina',
      aspiration: 'Turboalimentado',
    });

    expectValidUuid(created.id);
    expect(created.manufacturerId).toBe(manufacturer.id);
    expect(created.displacement).toBe(2.0);

    // Get by ID
    const byIdRes = await publicApi.get(`/api/v1/engines/${created.id}`);
    expect(byIdRes.status()).toBe(200);
    const byIdBody = (await byIdRes.json()) as { status: string; data: EngineResponse };
    expect(byIdBody.data.id).toBe(created.id);
    expect(byIdBody.data.code).toBe(created.code);

    // Get by Code
    const byCodeRes = await publicApi.get(
      `/api/v1/engines/code/${encodeURIComponent(created.code)}`,
    );
    expect(byCodeRes.status()).toBe(200);
    const byCodeBody = (await byCodeRes.json()) as { status: string; data: EngineResponse };
    expect(byCodeBody.data.id).toBe(created.id);
    expect(byCodeBody.data.code).toBe(created.code);

    // Get by manufacturer ID
    const byMfgIdRes = await publicApi.get(`/api/v1/engines/manufacturer/id/${manufacturer.id}`);
    expect(byMfgIdRes.status()).toBe(200);
    const byMfgIdBody = (await byMfgIdRes.json()) as { status: string; data: EngineResponse[] };
    expect(byMfgIdBody.data.some((e) => e.id === created.id)).toBe(true);

    // Get by manufacturer Name (case-insensitive)
    const byMfgNameRes = await publicApi.get(
      `/api/v1/engines/manufacturer/name/${encodeURIComponent(manufacturer.name.toLowerCase())}`,
    );
    expect(byMfgNameRes.status()).toBe(200);
    const byMfgNameBody = (await byMfgNameRes.json()) as {
      status: string;
      data: EngineResponse[];
    };
    expect(byMfgNameBody.data.some((e) => e.id === created.id)).toBe(true);

    // Update
    const patchRes = await authApi.patch(`/api/v1/engines/${created.id}`, {
      data: {
        synchronism: 'Corrente de comando',
        valves: 16,
      },
    });
    expect(patchRes.status()).toBe(200);
    const patchBody = (await patchRes.json()) as { status: string; data: EngineResponse };
    expect(patchBody.data.synchronism).toBe('Corrente de comando');

    // Delete
    const deleteRes = await authApi.delete(`/api/v1/engines/${created.id}`);
    expect(deleteRes.status()).toBe(204);

    // Verify deleted
    const afterDeleteRes = await publicApi.get(`/api/v1/engines/${created.id}`);
    await expectAppError(afterDeleteRes, 404, 'Motor não encontrado.');
  });

  test('POST /api/v1/engines should allow multiple engines with the same code', async ({
    factories,
  }) => {
    const manufacturer = await factories.manufacturers.create();
    const sharedCode = `[PW-TEST]-SHARED-${crypto.randomUUID().slice(0, 6)}`;

    const first = await factories.engines.create({
      manufacturerId: manufacturer.id,
      code: sharedCode,
      displacement: 1.0,
      aspiration: 'Aspirado natural',
    });

    const second = await factories.engines.create({
      manufacturerId: manufacturer.id,
      code: sharedCode,
      displacement: 1.0,
      aspiration: 'Turboalimentado',
    });

    expect(first.id).not.toBe(second.id);
    expect(first.code).toBe(second.code);
  });

  test('GET /api/v1/engines should support filtering, sorting, and pagination', async ({
    publicApi,
    factories,
  }) => {
    const manufacturer = await factories.manufacturers.create();

    const engineA = await factories.engines.create({
      manufacturerId: manufacturer.id,
      code: `[PW-TEST]-A-${crypto.randomUUID().slice(0, 5)}`,
      displacement: 1.0,
      fuelType: 'Flex',
      aspiration: 'Aspirado natural',
    });
    const engineB = await factories.engines.create({
      manufacturerId: manufacturer.id,
      code: `[PW-TEST]-B-${crypto.randomUUID().slice(0, 5)}`,
      displacement: 2.0,
      fuelType: 'Gasolina',
      aspiration: 'Turboalimentado',
    });
    const engineC = await factories.engines.create({
      manufacturerId: manufacturer.id,
      code: `[PW-TEST]-C-${crypto.randomUUID().slice(0, 5)}`,
      displacement: 1.6,
      fuelType: 'Flex',
      aspiration: 'Aspirado natural',
    });

    // Pagination + sort by displacement desc scoped to test manufacturer
    const page1Res = await publicApi.get('/api/v1/engines', {
      params: {
        manufacturerId: manufacturer.id,
        sortBy: 'displacement',
        order: 'desc',
        page: 1,
        limit: 2,
      },
    });
    expect(page1Res.status()).toBe(200);
    const page1Body = (await page1Res.json()) as {
      status: string;
      data: EngineResponse[];
      pagination: PaginationMeta;
    };

    expect(page1Body.data.map((e) => e.id)).toEqual([engineB.id, engineC.id]);
    expectPaginationMeta(page1Body.pagination, {
      page: 1,
      limit: 2,
      totalItems: 3,
      totalPages: 2,
      hasNextPage: true,
      hasPreviousPage: false,
    });

    const page2Res = await publicApi.get('/api/v1/engines', {
      params: {
        manufacturerId: manufacturer.id,
        sortBy: 'displacement',
        order: 'desc',
        page: 2,
        limit: 2,
      },
    });
    expect(page2Res.status()).toBe(200);
    const page2Body = (await page2Res.json()) as {
      data: EngineResponse[];
      pagination: PaginationMeta;
    };
    expect(page2Body.data.map((e) => e.id)).toEqual([engineA.id]);
    expectPaginationMeta(page2Body.pagination, {
      page: 2,
      limit: 2,
      totalItems: 3,
      totalPages: 2,
      hasNextPage: false,
      hasPreviousPage: true,
    });

    // Filter by manufacturerName + fuelType + aspiration
    const filteredRes = await publicApi.get('/api/v1/engines', {
      params: {
        manufacturerName: manufacturer.name,
        fuelType: 'Flex',
        aspiration: 'Aspirado',
      },
    });
    expect(filteredRes.status()).toBe(200);
    const filteredBody = (await filteredRes.json()) as { data: EngineResponse[] };
    expect(filteredBody.data.map((e) => e.id)).toEqual(
      expect.arrayContaining([engineA.id, engineC.id]),
    );
    expect(filteredBody.data.some((e) => e.id === engineB.id)).toBe(false);

    // Filter by code substring
    const byCodeFilterRes = await publicApi.get('/api/v1/engines', {
      params: {
        manufacturerId: manufacturer.id,
        code: engineB.code,
      },
    });
    expect(byCodeFilterRes.status()).toBe(200);
    const byCodeFilterBody = (await byCodeFilterRes.json()) as { data: EngineResponse[] };
    expect(byCodeFilterBody.data).toHaveLength(1);
    expect(byCodeFilterBody.data[0].id).toBe(engineB.id);
  });

  test('Protected routes, validation errors, and FK constraint errors', async ({
    publicApi,
    authApi,
    factories,
  }) => {
    const missingId = crypto.randomUUID();
    const engine = await factories.engines.create();

    // Auth checks
    const unauthPost = await publicApi.post('/api/v1/engines', {
      data: buildEngineData(engine.manufacturerId),
    });
    await expectAppError(unauthPost, 401, 'Token não fornecido');

    const unauthPatch = await publicApi.patch(`/api/v1/engines/${engine.id}`, {
      data: { valves: 8 },
    });
    await expectAppError(unauthPatch, 401, 'Token não fornecido');

    const unauthDelete = await publicApi.delete(`/api/v1/engines/${engine.id}`);
    await expectAppError(unauthDelete, 401, 'Token não fornecido');

    // Validation errors
    const badDisplacement = await authApi.post('/api/v1/engines', {
      data: buildEngineData(engine.manufacturerId, { displacement: -1.5 }),
    });
    await expectValidationError(badDisplacement, 'displacement');

    const badValves = await authApi.post('/api/v1/engines', {
      data: buildEngineData(engine.manufacturerId, { valves: 16.5 }),
    });
    await expectValidationError(badValves, 'valves');

    const badQueryLimit = await publicApi.get('/api/v1/engines?limit=101');
    await expectValidationError(badQueryLimit, 'limit');

    const badMfgUuid = await publicApi.get('/api/v1/engines/manufacturer/id/invalid-uuid');
    await expectValidationError(badMfgUuid, 'manufacturerId');

    // Invalid UUID on /:id
    const nonUuidSegment = await publicApi.get('/api/v1/engines/not-a-uuid');
    await expectValidationError(nonUuidSegment, 'id');

    // Non-existent engine code on /code/:code -> 404
    const missingCodeRes = await publicApi.get(`/api/v1/engines/code/MISSING-${missingId}`);
    await expectAppError(missingCodeRes, 404, 'Motor não encontrado.');

    // Non-existent manufacturer FK on POST -> 400
    const missingMfgFk = await authApi.post('/api/v1/engines', {
      data: buildEngineData(missingId),
    });
    await expectAppError(missingMfgFk, 400, 'O fabricante ou motor informado não existe.');

    // Empty PATCH body -> 400
    const emptyPatch = await authApi.patch(`/api/v1/engines/${engine.id}`, { data: {} });
    await expectValidationError(emptyPatch);

    // 404 on missing ID
    const missingPatch = await authApi.patch(`/api/v1/engines/${missingId}`, {
      data: { valves: 8 },
    });
    await expectAppError(missingPatch, 404, 'Motor não encontrado.');

    const missingDelete = await authApi.delete(`/api/v1/engines/${missingId}`);
    await expectAppError(missingDelete, 404, 'Motor não encontrado.');
  });

  test('DELETE /api/v1/engines/:id should return 409 when referenced by a vehicle', async ({
    authApi,
    factories,
  }) => {
    const vehicle = await factories.vehicles.create();

    const deleteRes = await authApi.delete(`/api/v1/engines/${vehicle.engineId}`);
    await expectAppError(
      deleteRes,
      409,
      'O registro está em uso por outros cadastros e não pode ser removido.',
    );
  });
});
