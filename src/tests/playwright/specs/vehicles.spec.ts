import crypto from 'node:crypto';

import { buildVehicleData, type VehicleResponse } from '../factories/index';
import { expect, test } from '../fixtures/api.fixture';
import {
  expectAppError,
  expectPaginationMeta,
  expectValidationError,
  expectValidUuid,
  type PaginationMeta,
} from '../helpers/assertions.helper';

test.describe('Vehicles Module (/api/v1/vehicles)', () => {
  test('CRUD lifecycle: create (with mocked image host), read, update, and delete', async ({
    publicApi,
    authApi,
    factories,
    mockServer,
  }) => {
    const mockBaseUrl = await mockServer.start();
    mockServer.mockRoute('GET /assets/onix-rs.jpg', {
      status: 200,
      headers: { 'Content-Type': 'image/jpeg' },
      body: 'mock-image-bytes',
    });

    const manufacturer = await factories.manufacturers.create();
    const engine = await factories.engines.create({ manufacturerId: manufacturer.id });
    const created = await factories.vehicles.create({
      manufacturerId: manufacturer.id,
      engineId: engine.id,
      image: `${mockBaseUrl}/assets/onix-rs.jpg`,
    });

    expectValidUuid(created.id);
    expect(created.manufacturerId).toBe(manufacturer.id);
    expect(created.engineId).toBe(engine.id);
    expect(created.image).toBe(`${mockBaseUrl}/assets/onix-rs.jpg`);

    // Verify mocked image endpoint is reachable deterministically without real internet
    const imageRes = await publicApi.get(created.image!);
    expect(imageRes.status()).toBe(200);
    expect(mockServer.receivedRequests).toContainEqual({
      method: 'GET',
      url: '/assets/onix-rs.jpg',
    });

    // Get by ID
    const byIdRes = await publicApi.get(`/api/v1/vehicles/${created.id}`);
    expect(byIdRes.status()).toBe(200);
    const byIdBody = (await byIdRes.json()) as { status: string; data: VehicleResponse };
    expect(byIdBody.data.id).toBe(created.id);
    expect(byIdBody.data.model).toBe(created.model);

    // Get by manufacturer ID
    const byMfgRes = await publicApi.get(`/api/v1/vehicles/manufacturer/id/${manufacturer.id}`);
    expect(byMfgRes.status()).toBe(200);
    const byMfgBody = (await byMfgRes.json()) as { status: string; data: VehicleResponse[] };
    expect(byMfgBody.data.some((v) => v.id === created.id)).toBe(true);

    // Get by engine ID
    const byEngineRes = await publicApi.get(`/api/v1/vehicles/engine/id/${engine.id}`);
    expect(byEngineRes.status()).toBe(200);
    const byEngineBody = (await byEngineRes.json()) as { status: string; data: VehicleResponse[] };
    expect(byEngineBody.data.some((v) => v.id === created.id)).toBe(true);

    // Update
    const patchRes = await authApi.patch(`/api/v1/vehicles/${created.id}`, {
      data: {
        power: 175,
        description: 'Versão atualizada nos testes de integração',
      },
    });
    expect(patchRes.status()).toBe(200);
    const patchBody = (await patchRes.json()) as { status: string; data: VehicleResponse };
    expect(patchBody.data.power).toBe(175);
    expect(patchBody.data.description).toBe('Versão atualizada nos testes de integração');

    // Delete and verify removal
    const deleteRes = await authApi.delete(`/api/v1/vehicles/${created.id}`);
    expect(deleteRes.status()).toBe(204);

    const afterDeleteRes = await publicApi.get(`/api/v1/vehicles/${created.id}`);
    await expectAppError(afterDeleteRes, 404, 'Veículo não encontrado.');
  });

  test('GET /api/v1/vehicles should support filtering, manufacturingPeriod, sorting, and pagination', async ({
    publicApi,
    factories,
  }) => {
    const manufacturer = await factories.manufacturers.create();
    const engine1 = await factories.engines.create({
      manufacturerId: manufacturer.id,
      code: `[PW-TEST]-VENG1-${crypto.randomUUID().slice(0, 5)}`,
    });
    const engine2 = await factories.engines.create({
      manufacturerId: manufacturer.id,
      code: `[PW-TEST]-VENG2-${crypto.randomUUID().slice(0, 5)}`,
    });

    const classic = await factories.vehicles.create({
      manufacturerId: manufacturer.id,
      engineId: engine1.id,
      model: `[PW-TEST] Classic ${crypto.randomUUID().slice(0, 5)}`,
      power: 90,
      torque: 13.0,
      manufacturingPeriodStart: 2010,
      manufacturingPeriodEnd: 2016,
    });

    const modern = await factories.vehicles.create({
      manufacturerId: manufacturer.id,
      engineId: engine2.id,
      model: `[PW-TEST] Modern ${crypto.randomUUID().slice(0, 5)}`,
      power: 180,
      torque: 28.5,
      manufacturingPeriodStart: 2021,
      manufacturingPeriodEnd: 2025,
    });

    const ongoing = await factories.vehicles.create({
      manufacturerId: manufacturer.id,
      engineId: engine2.id,
      model: `[PW-TEST] Ongoing ${crypto.randomUUID().slice(0, 5)}`,
      power: 130,
      torque: 20.4,
      manufacturingPeriodStart: 2022,
      manufacturingPeriodEnd: null,
    });

    // Pagination + sort by power desc
    const page1Res = await publicApi.get('/api/v1/vehicles', {
      params: {
        manufacturerId: manufacturer.id,
        sortBy: 'power',
        order: 'desc',
        page: 1,
        limit: 2,
      },
    });
    expect(page1Res.status()).toBe(200);
    const page1Body = (await page1Res.json()) as {
      data: VehicleResponse[];
      pagination: PaginationMeta;
    };
    expect(page1Body.data.map((v) => v.id)).toEqual([modern.id, ongoing.id]);
    expectPaginationMeta(page1Body.pagination, {
      page: 1,
      limit: 2,
      totalItems: 3,
      totalPages: 2,
      hasNextPage: true,
      hasPreviousPage: false,
    });

    // Filter by manufacturingPeriod range (should include open-ended vehicle started in 2022)
    const periodRes = await publicApi.get('/api/v1/vehicles', {
      params: {
        manufacturerId: manufacturer.id,
        manufacturingPeriod: '2022-2024',
      },
    });
    expect(periodRes.status()).toBe(200);
    const periodBody = (await periodRes.json()) as { data: VehicleResponse[] };
    expect(periodBody.data.map((v) => v.id)).toEqual(
      expect.arrayContaining([modern.id, ongoing.id]),
    );
    expect(periodBody.data.some((v) => v.id === classic.id)).toBe(false);

    // Filter by engineCode and manufacturerName
    const byEngineCodeRes = await publicApi.get('/api/v1/vehicles', {
      params: {
        manufacturerName: manufacturer.name,
        engineCode: engine1.code,
      },
    });
    expect(byEngineCodeRes.status()).toBe(200);
    const byEngineCodeBody = (await byEngineCodeRes.json()) as { data: VehicleResponse[] };
    expect(byEngineCodeBody.data).toHaveLength(1);
    expect(byEngineCodeBody.data[0].id).toBe(classic.id);

    // Filter by model substring
    const byModelRes = await publicApi.get('/api/v1/vehicles', {
      params: {
        manufacturerId: manufacturer.id,
        model: 'Modern',
      },
    });
    expect(byModelRes.status()).toBe(200);
    const byModelBody = (await byModelRes.json()) as { data: VehicleResponse[] };
    expect(byModelBody.data).toHaveLength(1);
    expect(byModelBody.data[0].id).toBe(modern.id);
  });

  test('Protected routes, validation errors, 404s, and FK constraint errors', async ({
    publicApi,
    authApi,
    factories,
  }) => {
    const missingId = crypto.randomUUID();
    const manufacturer = await factories.manufacturers.create();
    const engine = await factories.engines.create({ manufacturerId: manufacturer.id });
    const vehicle = await factories.vehicles.create({
      manufacturerId: manufacturer.id,
      engineId: engine.id,
    });

    // Auth checks
    const unauthPost = await publicApi.post('/api/v1/vehicles', {
      data: buildVehicleData(manufacturer.id, engine.id),
    });
    await expectAppError(unauthPost, 401, 'Token não fornecido');

    const unauthPatch = await publicApi.patch(`/api/v1/vehicles/${vehicle.id}`, {
      data: { power: 200 },
    });
    await expectAppError(unauthPatch, 401, 'Token não fornecido');

    const unauthDelete = await publicApi.delete(`/api/v1/vehicles/${vehicle.id}`);
    await expectAppError(unauthDelete, 401, 'Token não fornecido');

    // DTO validation errors
    const negativePower = await authApi.post('/api/v1/vehicles', {
      data: buildVehicleData(manufacturer.id, engine.id, { power: -10 }),
    });
    await expectValidationError(negativePower, 'power');

    const invalidYear = await authApi.post('/api/v1/vehicles', {
      data: buildVehicleData(manufacturer.id, engine.id, { manufacturingPeriodStart: 1850 }),
    });
    await expectValidationError(invalidYear, 'manufacturingPeriodStart');

    const invalidImage = await authApi.post('/api/v1/vehicles', {
      data: buildVehicleData(manufacturer.id, engine.id, { image: 'not-a-valid-url' }),
    });
    await expectValidationError(invalidImage, 'image');

    const invalidPeriodQuery = await publicApi.get('/api/v1/vehicles?manufacturingPeriod=invalid');
    await expectValidationError(invalidPeriodQuery, 'manufacturingPeriod');

    const invalidIdParam = await publicApi.get('/api/v1/vehicles/not-a-uuid');
    await expectValidationError(invalidIdParam, 'id');

    // Non-existent FK on POST -> 400
    const missingFk = await authApi.post('/api/v1/vehicles', {
      data: buildVehicleData(missingId, missingId),
    });
    await expectAppError(missingFk, 400, 'O fabricante ou motor informado não existe.');

    // Empty PATCH body -> 400
    const emptyPatch = await authApi.patch(`/api/v1/vehicles/${vehicle.id}`, { data: {} });
    await expectValidationError(emptyPatch);

    // 404 cases
    const missingVehicle = await publicApi.get(`/api/v1/vehicles/${missingId}`);
    await expectAppError(missingVehicle, 404, 'Veículo não encontrado.');

    const missingByMfg = await publicApi.get(`/api/v1/vehicles/manufacturer/id/${missingId}`);
    await expectAppError(missingByMfg, 404, 'Veículos não encontrados para esse fabricante.');

    const missingByEngine = await publicApi.get(`/api/v1/vehicles/engine/id/${missingId}`);
    await expectAppError(missingByEngine, 404, 'Veículos não encontrados para esse motor.');

    const missingPatch = await authApi.patch(`/api/v1/vehicles/${missingId}`, {
      data: { power: 200 },
    });
    await expectAppError(missingPatch, 404, 'Veículo não encontrado.');

    const missingDelete = await authApi.delete(`/api/v1/vehicles/${missingId}`);
    await expectAppError(missingDelete, 404, 'Veículo não encontrado.');
  });
});
