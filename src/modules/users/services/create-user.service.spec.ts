import { UsersRepository } from '@modules/users/repositories/users.repository';
import { ConflictError } from '@shared/errors/AppError';
import { hashPassword } from '@shared/utils/password';

import { CreateUserService } from './create-user.service';

jest.mock('@shared/utils/password', () => ({
  hashPassword: jest.fn(),
}));

describe('CreateUserService', () => {
  let createUserService: CreateUserService;
  let usersRepositoryMock: jest.Mocked<Pick<UsersRepository, 'findByEmail' | 'create'>>;
  const mockedHashPassword = jest.mocked(hashPassword);

  beforeEach(() => {
    jest.clearAllMocks();

    usersRepositoryMock = {
      findByEmail: jest.fn(),
      create: jest.fn(),
    };

    createUserService = new CreateUserService(usersRepositoryMock as unknown as UsersRepository);
  });

  it('deve criar um usuário com senha hasheada e retornar o DTO sem a senha', async () => {
    const input = {
      name: 'Carlos Silva',
      email: 'carlos@email.com',
      password: 'MinhaSenhaForte123',
    };

    const passwordHash = '$2b$12$hashedpasswordvalue';
    const createdAt = new Date('2026-11-30T10:00:00.000Z');
    const updatedAt = new Date('2026-11-30T10:00:00.000Z');

    usersRepositoryMock.findByEmail.mockResolvedValue(null);
    mockedHashPassword.mockResolvedValue(passwordHash);
    usersRepositoryMock.create.mockResolvedValue({
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: input.name,
      email: input.email,
      password: passwordHash,
      createdAt,
      updatedAt,
    });

    const result = await createUserService.execute(input);

    expect(usersRepositoryMock.findByEmail).toHaveBeenCalledWith(input.email);
    expect(mockedHashPassword).toHaveBeenCalledWith(input.password);
    expect(usersRepositoryMock.create).toHaveBeenCalledWith({
      name: input.name,
      email: input.email,
      password: passwordHash,
    });

    expect(result).toEqual({
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: input.name,
      email: input.email,
      createdAt,
      updatedAt,
    });
    expect(result).not.toHaveProperty('password');
  });

  it('deve lançar ConflictError se já existir usuário com o mesmo e-mail', async () => {
    const input = {
      name: 'Carlos Silva',
      email: 'carlos@email.com',
      password: 'MinhaSenhaForte123',
    };

    usersRepositoryMock.findByEmail.mockResolvedValue({
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Usuário Existente',
      email: input.email,
      password: '$2b$12$existinghash',
      createdAt: new Date('2026-11-01T10:00:00.000Z'),
      updatedAt: new Date('2026-11-01T10:00:00.000Z'),
    });

    await expect(createUserService.execute(input)).rejects.toThrow(ConflictError);
    await expect(createUserService.execute(input)).rejects.toThrow(
      'Já existe um usuário cadastrado com este e-mail.',
    );

    expect(mockedHashPassword).not.toHaveBeenCalled();
    expect(usersRepositoryMock.create).not.toHaveBeenCalled();
  });

  it('deve propagar erro caso o repositório falhe ao criar o usuário', async () => {
    const input = {
      name: 'Carlos Silva',
      email: 'carlos@email.com',
      password: 'MinhaSenhaForte123',
    };

    usersRepositoryMock.findByEmail.mockResolvedValue(null);
    mockedHashPassword.mockResolvedValue('$2b$12$hashedpasswordvalue');
    usersRepositoryMock.create.mockRejectedValue(new Error('Falha ao inserir no banco'));

    await expect(createUserService.execute(input)).rejects.toThrow('Falha ao inserir no banco');
  });
});
