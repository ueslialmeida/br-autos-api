import { expect, test } from '../fixtures/api.fixture';

test.describe('Health, Root & OpenAPI Docs', () => {
  test('GET / should return welcome message and Helmet security headers', async ({ publicApi }) => {
    const response = await publicApi.get('/');

    expect(response.status()).toBe(200);
    expect(response.headers()['x-content-type-options']).toBe('nosniff');
    expect(response.headers()['x-frame-options']).toBe('SAMEORIGIN');

    const body = (await response.json()) as { message: string };
    expect(body).toEqual({ message: 'Welcome to the BR Autos API' });
  });

  test('GET /health should return OK status, ISO timestamp, and numeric uptime', async ({
    publicApi,
  }) => {
    const response = await publicApi.get('/health');

    expect(response.status()).toBe(200);
    const body = (await response.json()) as {
      status: string;
      timestamp: string;
      uptime: number;
    };

    expect(body.status).toBe('OK');
    expect(Date.parse(body.timestamp)).not.toBeNaN();
    expect(typeof body.uptime).toBe('number');
    expect(body.uptime).toBeGreaterThanOrEqual(0);
  });

  test('GET /api should return API running status', async ({ publicApi }) => {
    const response = await publicApi.get('/api');

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ message: 'API is running' });
  });

  test('GET /api-docs.json should serve OpenAPI specification with registered modules', async ({
    publicApi,
  }) => {
    const response = await publicApi.get('/api-docs.json');

    expect(response.status()).toBe(200);
    const spec = (await response.json()) as {
      openapi: string;
      paths: Record<string, unknown>;
    };

    expect(spec.openapi).toMatch(/^3\./);
    expect(spec.paths).toBeDefined();
    expect(spec.paths['/auth/login']).toBeDefined();
    expect(spec.paths['/manufacturers']).toBeDefined();
    expect(spec.paths['/engines']).toBeDefined();
    expect(spec.paths['/vehicles']).toBeDefined();
    expect(spec.paths['/users']).toBeDefined();
  });

  test('GET /api-docs/ should serve Swagger UI HTML', async ({ publicApi }) => {
    const response = await publicApi.get('/api-docs/');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/html');
    const html = await response.text();
    expect(html).toContain('Swagger UI');
  });
});
