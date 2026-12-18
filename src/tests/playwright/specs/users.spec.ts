import { buildUserData, type UserResponse } from '../factories/index';
import { expect, test } from '../fixtures/api.fixture';
import {
  expectAppError,
  expectValidationError,
  expectValidUuid,
} from '../helpers/assertions.helper';

test.describe('Users Module (/api/v1/users)', () => {
  test('POST /api/v1/users should require authentication', async ({ publicApi }) => {
    const response = await publicApi.post('/api/v1/users', {
      data: buildUserData(),
    });

    await expectAppError(response, 401, 'Token não fornecido');
  });

  test('POST /api/v1/users should create a user without exposing password and allow login', async ({
    authApi,
    publicApi,
    factories,
  }) => {
    const { payload, user } = await factories.users.create({
      email: `  PW-TEST-UPPER-${Date.now()}@BR-AUTOS.TEST `,
    });

    expectValidUuid(user.id);
    expect(user.name).toBe(payload.name);
    expect(user.email).toBe(payload.email.trim().toLowerCase());
    expect((user as unknown as Record<string, unknown>).password).toBeUndefined();
    expect(Date.parse(user.createdAt)).not.toBeNaN();
    expect(Date.parse(user.updatedAt)).not.toBeNaN();

    const loginRes = await publicApi.post('/api/v1/auth/login', {
      data: {
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
      },
    });
    expect(loginRes.status()).toBe(200);

    const listRes = await authApi.get('/api/v1/users');
    expect(listRes.status()).toBe(200);
    const listBody = (await listRes.json()) as { status: string; data: UserResponse[] };
    expect(listBody.status).toBe('success');

    const found = listBody.data.find((item) => item.id === user.id);
    expect(found).toBeDefined();
    expect((found as unknown as Record<string, unknown>).password).toBeUndefined();
  });

  test('POST /api/v1/users should return 409 when email already exists', async ({
    authApi,
    factories,
  }) => {
    const { user } = await factories.users.create();

    const duplicateRes = await authApi.post('/api/v1/users', {
      data: buildUserData({ email: user.email.toUpperCase() }),
    });

    await expectAppError(duplicateRes, 409, 'Já existe um usuário cadastrado com este e-mail.');
  });

  test('POST /api/v1/users should return 400 for invalid input fields', async ({ authApi }) => {
    const shortNameRes = await authApi.post('/api/v1/users', {
      data: buildUserData({ name: 'A' }),
    });
    await expectValidationError(shortNameRes, 'name');

    const invalidEmailRes = await authApi.post('/api/v1/users', {
      data: buildUserData({ email: 'invalid-email' }),
    });
    await expectValidationError(invalidEmailRes, 'email');

    const shortPasswordRes = await authApi.post('/api/v1/users', {
      data: buildUserData({ password: '1234567' }),
    });
    await expectValidationError(shortPasswordRes, 'password');
  });

  test('GET /api/v1/users should require authentication and list users safely', async ({
    publicApi,
    authApi,
    factories,
  }) => {
    const unauthRes = await publicApi.get('/api/v1/users');
    await expectAppError(unauthRes, 401, 'Token não fornecido');

    const { user } = await factories.users.create();
    const authRes = await authApi.get('/api/v1/users');

    expect(authRes.status()).toBe(200);
    const body = (await authRes.json()) as { status: string; data: UserResponse[] };
    expect(body.status).toBe('success');
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.some((u) => u.id === user.id)).toBe(true);
    for (const u of body.data) {
      expect((u as unknown as Record<string, unknown>).password).toBeUndefined();
    }
  });
});
