import { GetUserByEmailService } from '@modules/users/services';
import { User } from '@modules/users/users.schema';
import { LoginError } from '@shared/errors/AppError';
import { verifyPassword } from '@shared/utils/password';
import jwt from 'jsonwebtoken';

import { LoginService } from './login.service';

jest.mock('@shared/utils/password', () => ({
  verifyPassword: jest.fn(),
}));

describe('LoginService', () => {
  const jwtSecret = 'super-secret-jwt-key';
  const jwtExpiresIn = '8h';

  let loginService: LoginService;
  let getUserByEmailServiceMock: jest.Mocked<Pick<GetUserByEmailService, 'execute'>>;
  let signSpy: jest.SpyInstance;
  const mockedVerifyPassword = jest.mocked(verifyPassword);

  beforeEach(() => {
    jest.clearAllMocks();

    getUserByEmailServiceMock = {
      execute: jest.fn(),
    };

    signSpy = jest.spyOn(jwt, 'sign');

    loginService = new LoginService(
      getUserByEmailServiceMock as unknown as GetUserByEmailService,
      jwtSecret,
      jwtExpiresIn,
    );
  });

  afterEach(() => {
    signSpy.mockRestore();
  });

  it('deve autenticar usuário válido, normalizar e-mail e retornar accessToken Bearer', async () => {
    const user: User = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Admin BR Autos',
      email: 'admin@brautos.com.br',
      password: '$2b$12$realhashedpassword',
      createdAt: new Date('2026-11-30T10:00:00.000Z'),
      updatedAt: new Date('2026-11-30T10:00:00.000Z'),
    };

    getUserByEmailServiceMock.execute.mockResolvedValue(user);
    mockedVerifyPassword.mockResolvedValue(true);
    signSpy.mockReturnValue('signed.jwt.token');

    const result = await loginService.execute({
      email: '  ADMIN@BRAUTOS.COM.BR  ',
      password: 'SenhaCorreta123',
    });

    expect(getUserByEmailServiceMock.execute).toHaveBeenCalledWith('admin@brautos.com.br');
    expect(mockedVerifyPassword).toHaveBeenCalledWith('SenhaCorreta123', user.password);
    expect(signSpy).toHaveBeenCalledWith(
      {
        sub: user.id,
        email: user.email,
      },
      jwtSecret,
      { expiresIn: jwtExpiresIn },
    );
    expect(result).toEqual({
      accessToken: 'signed.jwt.token',
      tokenType: 'Bearer',
    });
  });

  it('deve comparar com hash dummy e lançar LoginError quando o usuário não existir', async () => {
    getUserByEmailServiceMock.execute.mockResolvedValue(null);
    mockedVerifyPassword.mockResolvedValue(false);

    const promise = loginService.execute({
      email: 'naoexiste@brautos.com.br',
      password: 'QualquerSenha123',
    });

    await expect(promise).rejects.toThrow(LoginError);
    await expect(promise).rejects.toThrow('Credenciais inválidas');

    expect(mockedVerifyPassword).toHaveBeenCalledWith(
      'QualquerSenha123',
      expect.stringMatching(/^\$2b\$12\$/),
    );
    expect(signSpy).not.toHaveBeenCalled();
  });

  it('deve lançar LoginError quando a senha for inválida', async () => {
    const user: User = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Admin BR Autos',
      email: 'admin@brautos.com.br',
      password: '$2b$12$realhashedpassword',
      createdAt: new Date('2026-11-30T10:00:00.000Z'),
      updatedAt: new Date('2026-11-30T10:00:00.000Z'),
    };

    getUserByEmailServiceMock.execute.mockResolvedValue(user);
    mockedVerifyPassword.mockResolvedValue(false);

    const promise = loginService.execute({
      email: 'admin@brautos.com.br',
      password: 'SenhaErrada123',
    });

    await expect(promise).rejects.toThrow(LoginError);
    await expect(promise).rejects.toThrow('Credenciais inválidas');
    expect(signSpy).not.toHaveBeenCalled();
  });

  it('deve propagar erro caso GetUserByEmailService falhe', async () => {
    getUserByEmailServiceMock.execute.mockRejectedValue(new Error('Erro ao buscar usuário'));

    await expect(
      loginService.execute({
        email: 'admin@brautos.com.br',
        password: 'SenhaCorreta123',
      }),
    ).rejects.toThrow('Erro ao buscar usuário');

    expect(mockedVerifyPassword).not.toHaveBeenCalled();
    expect(signSpy).not.toHaveBeenCalled();
  });
});
