import { UsersRepository } from '@modules/users/repositories/users.repository';
import { ListUserService } from '@modules/users/services/index';

describe('ListUserService', () => {
  let listUserService: ListUserService;
  let usersRepositoryMock: jest.Mocked<Pick<UsersRepository, 'findAll'>>;

  beforeEach(() => {
    jest.clearAllMocks();

    usersRepositoryMock = {
      findAll: jest.fn(),
    };

    listUserService = new ListUserService(usersRepositoryMock as unknown as UsersRepository);
  });

  it('deve retornar a lista de usuários formatada como DTO sem a senha', async () => {
    const firstUserId = '550e8400-e29b-41d4-a716-446655440001';
    const secondUserId = '550e8400-e29b-41d4-a716-446655440002';
    const createdAt = new Date('2026-11-30T10:00:00.000Z');
    const updatedAt = new Date('2026-11-30T10:00:00.000Z');

    usersRepositoryMock.findAll.mockResolvedValue([
      {
        id: firstUserId,
        name: 'Carlos Silva',
        email: 'carlos@email.com',
        password: '$2b$12$hashedpasswordvalue1',
        createdAt,
        updatedAt,
      },
      {
        id: secondUserId,
        name: 'Ana Souza',
        email: 'ana@email.com',
        password: '$2b$12$hashedpasswordvalue2',
        createdAt,
        updatedAt,
      },
    ]);

    const result = await listUserService.execute();

    expect(usersRepositoryMock.findAll).toHaveBeenCalledTimes(1);
    expect(result).toEqual([
      {
        id: firstUserId,
        name: 'Carlos Silva',
        email: 'carlos@email.com',
        createdAt,
        updatedAt,
      },
      {
        id: secondUserId,
        name: 'Ana Souza',
        email: 'ana@email.com',
        createdAt,
        updatedAt,
      },
    ]);
    result.forEach((user) => {
      expect(user).not.toHaveProperty('password');
    });
  });

  it('deve retornar um array vazio quando não houver usuários cadastrados', async () => {
    usersRepositoryMock.findAll.mockResolvedValue([]);

    const result = await listUserService.execute();

    expect(usersRepositoryMock.findAll).toHaveBeenCalledTimes(1);
    expect(result).toEqual([]);
  });

  it('deve propagar o erro caso o repositório falhe ao listar usuários', async () => {
    usersRepositoryMock.findAll.mockRejectedValue(new Error('Falha ao listar usuários'));

    await expect(listUserService.execute()).rejects.toThrow('Falha ao listar usuários');
    expect(usersRepositoryMock.findAll).toHaveBeenCalledTimes(1);
  });
});
