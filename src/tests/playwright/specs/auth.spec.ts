import { expect, test } from '../fixtures/api.fixture';
import { expectAppError, expectValidationError } from '../helpers/assertions.helper';

test.describe('Authentication & JWT Middleware', () => {
  test('POST /api/v1/auth/login should return Bearer accessToken for valid credentials', async ({
    publicApi,
    workerAuth,
  }) => {
    const response = await publicApi.post('/api/v1/auth/login', {
      data: {
        email: workerAuth.adminUser.email,
        password: workerAuth.adminUser.password,
      },
    });

    expect(response.status()).toBe(200);
    const body = (await response.json()) as {
      status: string;
      data: { accessToken: string; tokenType: string };
    };

    expect(body.status).toBe('success');
    expect(body.data.tokenType).toBe('Bearer');
    expect(body.data.accessToken.split('.')).toHaveLength(3);
  });

  test('POST /api/v1/auth/login should normalize email case and surrounding whitespace', async ({
    publicApi,
    workerAuth,
  }) => {
    const response = await publicApi.post('/api/v1/auth/login', {
      data: {
        email: `  ${workerAuth.adminUser.email.toUpperCase()}  `,
        password: workerAuth.adminUser.password,
      },
    });

    expect(response.status()).toBe(200);
    const body = (await response.json()) as {
      status: string;
      data: { accessToken: string; tokenType: string };
    };
    expect(body.data.tokenType).toBe('Bearer');
    expect(body.data.accessToken).toBeTruthy();
  });

  test('POST /api/v1/auth/login should return 401 for wrong password', async ({
    publicApi,
    workerAuth,
  }) => {
    const response = await publicApi.post('/api/v1/auth/login', {
      data: {
        email: workerAuth.adminUser.email,
        password: 'wrong-password-123',
      },
    });

    await expectAppError(response, 401, 'Credenciais inválidas');
  });

  test('POST /api/v1/auth/login should return 401 for non-existent email', async ({
    publicApi,
  }) => {
    const response = await publicApi.post('/api/v1/auth/login', {
      data: {
        email: 'nonexistent-user@br-autos.test',
        password: 'SomePassword123!',
      },
    });

    await expectAppError(response, 401, 'Credenciais inválidas');
  });

  test('POST /api/v1/auth/login should return 400 when payload fails Zod validation', async ({
    publicApi,
  }) => {
    const invalidEmailRes = await publicApi.post('/api/v1/auth/login', {
      data: {
        email: 'not-an-email',
        password: 'password123',
      },
    });
    await expectValidationError(invalidEmailRes, 'email');

    const emptyPasswordRes = await publicApi.post('/api/v1/auth/login', {
      data: {
        email: 'valid@br-autos.test',
        password: '',
      },
    });
    await expectValidationError(emptyPasswordRes, 'password');
  });

  test('Protected routes should reject missing, malformed, expired, wrong-secret, and tampered JWTs', async ({
    publicApi,
    workerAuth,
    jwtMock,
  }) => {
    const missingHeader = await publicApi.get('/api/v1/users');
    await expectAppError(missingHeader, 401, 'Token não fornecido');

    const nonBearerHeader = await publicApi.get('/api/v1/users', {
      headers: { Authorization: 'Basic dXNlcjpwYXNz' },
    });
    await expectAppError(nonBearerHeader, 401, 'Token não fornecido');

    const emptyBearer = await publicApi.get('/api/v1/users', {
      headers: { Authorization: 'Bearer   ' },
    });
    await expectAppError(emptyBearer, 401, 'Token não fornecido');

    const expiredRes = await publicApi.get('/api/v1/users', {
      headers: { Authorization: `Bearer ${jwtMock.createExpiredToken()}` },
    });
    await expectAppError(expiredRes, 401, 'Token inválido ou expirado');

    const wrongSecretRes = await publicApi.get('/api/v1/users', {
      headers: { Authorization: `Bearer ${jwtMock.createWrongSecretToken()}` },
    });
    await expectAppError(wrongSecretRes, 401, 'Token inválido ou expirado');

    const tamperedRes = await publicApi.get('/api/v1/users', {
      headers: { Authorization: `Bearer ${jwtMock.tamperToken(workerAuth.accessToken)}` },
    });
    await expectAppError(tamperedRes, 401, 'Token inválido ou expirado');

    const malformedPayloadRes = await publicApi.get('/api/v1/users', {
      headers: {
        Authorization: `Bearer ${jwtMock.createMalformedPayloadToken({ email: 12345 })}`,
      },
    });
    await expectAppError(malformedPayloadRes, 401, 'Token inválido ou expirado');
  });
});
