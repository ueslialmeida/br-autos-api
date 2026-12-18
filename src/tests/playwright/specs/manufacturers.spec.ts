import crypto from 'node:crypto';

import { buildManufacturerData, type ManufacturerResponse } from '../factories/index';
import { expect, test } from '../fixtures/api.fixture';
import {
  expectAppError,
  expectValidationError,
  expectValidUuid,
} from '../helpers/assertions.helper';

test.describe('Manufacturers Module (/api/v1/manufacturers)', () => {
  test('CRUD lifecycle: create, read by id/name, list, update, and delete', async ({
    publicApi,
    authApi,
    factories,
  }) => {
    const created = await factories.manufacturers.create();
    expectValidUuid(created.id);
    expect(Date.parse(created.createdAt)).not.toBeNaN();

    // List (public)
    const listRes = await publicApi.get('/api/v1/manufacturers');
    expect(listRes.status()).toBe(200);
    const listBody = (await listRes.json()) as { status: string; data: ManufacturerResponse[] };
    expect(listBody.status).toBe('success');
    expect(listBody.data.some((m) => m.id === created.id && m.name === created.name)).toBe(true);

    // Get by ID (public)
    const byIdRes = await publicApi.get(`/api/v1/manufacturers/${created.id}`);
    expect(byIdRes.status()).toBe(200);
    const byIdBody = (await byIdRes.json()) as { status: string; data: ManufacturerResponse };
    expect(byIdBody.data.id).toBe(created.id);
    expect(byIdBody.data.name).toBe(created.name);

    // Get by Name (case-insensitive)
    const byNameRes = await publicApi.get(
      `/api/v1/manufacturers/name/${encodeURIComponent(created.name.toLowerCase())}`,
    );
    expect(byNameRes.status()).toBe(200);
    const byNameBody = (await byNameRes.json()) as { status: string; data: ManufacturerResponse };
    expect(byNameBody.data.id).toBe(created.id);

    // Update (authenticated)
    const updatedName = `${created.name} Updated`;
    const patchRes = await authApi.patch(`/api/v1/manufacturers/${created.id}`, {
      data: { name: updatedName },
    });
    expect(patchRes.status()).toBe(200);
    const patchBody = (await patchRes.json()) as { status: string; data: ManufacturerResponse };
    expect(patchBody.data.name).toBe(updatedName);

    // Delete (authenticated)
    const deleteRes = await authApi.delete(`/api/v1/manufacturers/${created.id}`);
    expect(deleteRes.status()).toBe(204);

    // Verify deleted
    const afterDeleteRes = await publicApi.get(`/api/v1/manufacturers/${created.id}`);
    await expectAppError(afterDeleteRes, 404, 'Fabricante não encontrado.');
  });

  test('Protected endpoints should require authentication', async ({ publicApi, factories }) => {
    const created = await factories.manufacturers.create();

    const postRes = await publicApi.post('/api/v1/manufacturers', {
      data: buildManufacturerData(),
    });
    await expectAppError(postRes, 401, 'Token não fornecido');

    const patchRes = await publicApi.patch(`/api/v1/manufacturers/${created.id}`, {
      data: { name: 'Unauthorized Update' },
    });
    await expectAppError(patchRes, 401, 'Token não fornecido');

    const deleteRes = await publicApi.delete(`/api/v1/manufacturers/${created.id}`);
    await expectAppError(deleteRes, 401, 'Token não fornecido');
  });

  test('POST /api/v1/manufacturers should reject duplicate names (case-insensitive) with 409', async ({
    authApi,
    factories,
  }) => {
    const created = await factories.manufacturers.create();

    const duplicateRes = await authApi.post('/api/v1/manufacturers', {
      data: { name: created.name.toUpperCase() },
    });

    await expectAppError(duplicateRes, 409, 'Fabricante já cadastrado com este nome.');
  });

  test('Validation and not-found error handling across endpoints', async ({
    publicApi,
    authApi,
    factories,
  }) => {
    const missingId = crypto.randomUUID();

    // Invalid body on create
    const emptyNameRes = await authApi.post('/api/v1/manufacturers', {
      data: { name: '' },
    });
    await expectValidationError(emptyNameRes, 'name');

    // Invalid UUID param
    const invalidIdRes = await publicApi.get('/api/v1/manufacturers/not-a-uuid');
    await expectValidationError(invalidIdRes, 'id');

    // Missing manufacturer by ID & Name
    const missingByIdRes = await publicApi.get(`/api/v1/manufacturers/${missingId}`);
    await expectAppError(missingByIdRes, 404, 'Fabricante não encontrado.');

    const missingByNameRes = await publicApi.get(
      `/api/v1/manufacturers/name/${encodeURIComponent(`missing-${missingId}`)}`,
    );
    await expectAppError(missingByNameRes, 404, 'Fabricante não encontrado.');

    // Empty PATCH body
    const created = await factories.manufacturers.create();
    const emptyPatchRes = await authApi.patch(`/api/v1/manufacturers/${created.id}`, {
      data: {},
    });
    await expectValidationError(emptyPatchRes);

    // PATCH and DELETE on missing ID
    const missingPatchRes = await authApi.patch(`/api/v1/manufacturers/${missingId}`, {
      data: { name: 'Does Not Exist' },
    });
    await expectAppError(missingPatchRes, 404, 'Fabricante não encontrado.');

    const missingDeleteRes = await authApi.delete(`/api/v1/manufacturers/${missingId}`);
    await expectAppError(missingDeleteRes, 404, 'Fabricante não encontrado.');
  });

  test('DELETE /api/v1/manufacturers/:id should return 409 when referenced by an engine', async ({
    authApi,
    factories,
  }) => {
    const manufacturer = await factories.manufacturers.create();
    await factories.engines.create({ manufacturerId: manufacturer.id });

    const deleteRes = await authApi.delete(`/api/v1/manufacturers/${manufacturer.id}`);
    await expectAppError(
      deleteRes,
      409,
      'O registro está em uso por outros cadastros e não pode ser removido.',
    );
  });
});
