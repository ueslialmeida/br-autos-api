import { UnauthorizedError } from '@shared/errors/AppError';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import { authMiddleware } from './auth.middleware';

describe('authMiddleware', () => {
  const originalJwtSecret = process.env.JWT_SECRET;
  let verifySpy: jest.SpyInstance;
  let resMock: jest.Mocked<Pick<Response, 'status' | 'json'>>;
  let nextMock: jest.MockedFunction<NextFunction>;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret-key';
    verifySpy = jest.spyOn(jwt, 'verify');
    resMock = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    nextMock = jest.fn();
  });

  afterEach(() => {
    verifySpy.mockRestore();
  });

  afterAll(() => {
    process.env.JWT_SECRET = originalJwtSecret;
  });

  it('deve lançar UnauthorizedError quando o header Authorization não for enviado', () => {
    const req = { headers: {} } as Request;

    expect(() => authMiddleware(req, resMock as unknown as Response, nextMock)).toThrow(
      UnauthorizedError,
    );
    expect(() => authMiddleware(req, resMock as unknown as Response, nextMock)).toThrow(
      'Token não fornecido',
    );
    expect(nextMock).not.toHaveBeenCalled();
  });

  it('deve lançar UnauthorizedError quando o header não começar com Bearer', () => {
    const req = {
      headers: { authorization: 'Basic abc123token' },
    } as Request;

    expect(() => authMiddleware(req, resMock as unknown as Response, nextMock)).toThrow(
      'Token não fornecido',
    );
    expect(nextMock).not.toHaveBeenCalled();
  });

  it('deve lançar UnauthorizedError quando o token vier vazio após Bearer', () => {
    const req = {
      headers: { authorization: 'Bearer    ' },
    } as Request;

    expect(() => authMiddleware(req, resMock as unknown as Response, nextMock)).toThrow(
      'Token inválido',
    );
    expect(nextMock).not.toHaveBeenCalled();
  });

  it('deve lançar UnauthorizedError quando JWT_SECRET não estiver configurado', () => {
    delete process.env.JWT_SECRET;

    const req = {
      headers: { authorization: 'Bearer valid-looking-token' },
    } as Request;

    expect(() => authMiddleware(req, resMock as unknown as Response, nextMock)).toThrow(
      'Token inválido',
    );
    expect(nextMock).not.toHaveBeenCalled();
  });

  it('deve lançar UnauthorizedError quando jwt.verify falhar ou token estiver expirado', () => {
    verifySpy.mockImplementation(() => {
      throw new Error('jwt expired');
    });

    const req = {
      headers: { authorization: 'Bearer expired.jwt.token' },
    } as Request;

    expect(() => authMiddleware(req, resMock as unknown as Response, nextMock)).toThrow(
      UnauthorizedError,
    );
    expect(() => authMiddleware(req, resMock as unknown as Response, nextMock)).toThrow(
      'Token inválido ou expirado',
    );
    expect(nextMock).not.toHaveBeenCalled();
  });

  it('deve lançar UnauthorizedError quando o payload decodificado não tiver sub ou email válido', () => {
    verifySpy.mockReturnValue({ sub: 'user-123' });

    const req = {
      headers: { authorization: 'Bearer token.sem.email' },
    } as Request;

    expect(() => authMiddleware(req, resMock as unknown as Response, nextMock)).toThrow(
      'Token inválido ou expirado',
    );
    expect(req.user).toBeUndefined();
    expect(nextMock).not.toHaveBeenCalled();
  });

  it('deve anexar req.user e chamar next() quando o token for válido', () => {
    const payload = {
      sub: '550e8400-e29b-41d4-a716-446655440000',
      email: 'admin@email.com',
    };

    verifySpy.mockReturnValue(payload);

    const req = {
      headers: { authorization: 'Bearer valid.jwt.token' },
    } as Request;

    authMiddleware(req, resMock as unknown as Response, nextMock);

    expect(verifySpy).toHaveBeenCalledWith('valid.jwt.token', 'test-secret-key');
    expect(req.user).toEqual({
      sub: payload.sub,
      email: payload.email,
    });
    expect(nextMock).toHaveBeenCalledTimes(1);
  });
});
