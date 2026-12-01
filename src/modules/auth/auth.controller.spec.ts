import { LoginService } from '@modules/auth/services/index';
import { LoginError } from '@shared/errors/AppError';
import { Request, Response } from 'express';
import { ZodError } from 'zod';

import { AuthController } from './auth.controller';

describe('AuthController', () => {
  let authController: AuthController;
  let loginServiceMock: jest.Mocked<Pick<LoginService, 'execute'>>;
  let resMock: jest.Mocked<Pick<Response, 'status' | 'json'>>;

  beforeEach(() => {
    jest.clearAllMocks();

    loginServiceMock = {
      execute: jest.fn(),
    };

    resMock = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    authController = new AuthController(loginServiceMock as unknown as LoginService);
  });

  describe('login', () => {
    it('deve validar o payload, autenticar o usuário e retornar status 200 com o token', async () => {
      const loginResult = {
        accessToken: 'jwt.access.token',
        tokenType: 'Bearer' as const,
      };

      loginServiceMock.execute.mockResolvedValue(loginResult);

      const req = {
        body: {
          email: '  ADMIN@BRAUTOS.COM.BR  ',
          password: 'SenhaCorreta123',
        },
      } as Request;

      await authController.login(req, resMock as unknown as Response);

      expect(loginServiceMock.execute).toHaveBeenCalledWith({
        email: 'admin@brautos.com.br',
        password: 'SenhaCorreta123',
      });
      expect(resMock.status).toHaveBeenCalledWith(200);
      expect(resMock.json).toHaveBeenCalledWith({
        status: 'success',
        data: loginResult,
      });
    });

    it('deve lançar ZodError quando o body for inválido', async () => {
      const req = {
        body: {
          email: 'email-invalido',
          password: '',
        },
      } as Request;

      await expect(authController.login(req, resMock as unknown as Response)).rejects.toThrow(
        ZodError,
      );

      expect(loginServiceMock.execute).not.toHaveBeenCalled();
      expect(resMock.status).not.toHaveBeenCalled();
      expect(resMock.json).not.toHaveBeenCalled();
    });

    it('deve propagar LoginError quando o LoginService rejeitar as credenciais', async () => {
      loginServiceMock.execute.mockRejectedValue(new LoginError('Credenciais inválidas'));

      const req = {
        body: {
          email: 'admin@brautos.com.br',
          password: 'SenhaErrada123',
        },
      } as Request;

      await expect(authController.login(req, resMock as unknown as Response)).rejects.toThrow(
        LoginError,
      );

      expect(resMock.status).not.toHaveBeenCalled();
      expect(resMock.json).not.toHaveBeenCalled();
    });
  });
});
