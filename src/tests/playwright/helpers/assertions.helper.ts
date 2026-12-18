import { expect, type APIResponse } from '@playwright/test';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export function expectValidUuid(value: unknown): void {
  expect(typeof value).toBe('string');
  expect(value as string).toMatch(UUID_REGEX);
}

export async function expectValidationError(
  response: APIResponse,
  expectedIssuePath?: string,
): Promise<{
  status: string;
  message: string;
  details: Array<{ path: Array<string | number>; message: string }>;
}> {
  expect(response.status()).toBe(400);
  const body = (await response.json()) as {
    status: string;
    message: string;
    details: Array<{ path: Array<string | number>; message: string }>;
  };

  expect(body.status).toBe('fail');
  expect(body.message).toBe('Dados de entrada inválidos');
  expect(Array.isArray(body.details)).toBe(true);
  expect(body.details.length).toBeGreaterThan(0);

  if (expectedIssuePath) {
    const paths = body.details.map((issue) => issue.path.join('.'));
    expect(paths).toContain(expectedIssuePath);
  }

  return body;
}

export async function expectAppError(
  response: APIResponse,
  statusCode: number,
  messageSubstring?: string,
): Promise<{ status: string; message: string }> {
  expect(response.status()).toBe(statusCode);
  const body = (await response.json()) as { status: string; message: string };

  expect(body.status).toBe('error');
  expect(typeof body.message).toBe('string');

  if (messageSubstring) {
    expect(body.message).toContain(messageSubstring);
  }

  return body;
}

export function expectPaginationMeta(
  meta: PaginationMeta,
  expected: Partial<PaginationMeta>,
): void {
  expect(typeof meta.page).toBe('number');
  expect(typeof meta.limit).toBe('number');
  expect(typeof meta.totalItems).toBe('number');
  expect(typeof meta.totalPages).toBe('number');
  expect(typeof meta.hasNextPage).toBe('boolean');
  expect(typeof meta.hasPreviousPage).toBe('boolean');

  if (expected.page !== undefined) expect(meta.page).toBe(expected.page);
  if (expected.limit !== undefined) expect(meta.limit).toBe(expected.limit);
  if (expected.totalItems !== undefined) expect(meta.totalItems).toBe(expected.totalItems);
  if (expected.totalPages !== undefined) expect(meta.totalPages).toBe(expected.totalPages);
  if (expected.hasNextPage !== undefined) expect(meta.hasNextPage).toBe(expected.hasNextPage);
  if (expected.hasPreviousPage !== undefined) {
    expect(meta.hasPreviousPage).toBe(expected.hasPreviousPage);
  }
}
