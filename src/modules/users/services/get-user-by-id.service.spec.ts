import { UsersRepository } from '@modules/users/repositories/users.repository';
import { NotFoundError } from '@shared/errors/AppError';

import { GetUserByIdService } from './get-user-by-id.service';

describe('GetUserByIdService', () => {
  let getUserByIdService: GetUserByIdService;
  let usersRepositoryMock: jest.Mocked<Pick<UsersRepository, 'findById'>>;

  beforeEach(() => {
    jest.clearAllMocks();

    usersRepositoryMock = {
      findById: jest.fn(),
    };

    getUserByIdService = new GetUserByIdService(usersRepositoryMock as unknown as UsersRepository);
  });

  it('deve retornar o usuário formatado como DTO sem a senha quando encontrado pelo id', async () => {
    const userId = '550e8400-e29b-41d4-a716-446655440000';
    const createdAt = new Date('2026-11-30T10:00:00.000Z');
    const updatedAt = new Date('2026-11-30T10:00:00.000Z');

    usersRepositoryMock.findById.mockResolvedValue({
      id: userId,
      name: 'Carlos Silva',
      email: 'carlos@email.com',
      password: '$2b$12$hashedpasswordvalue',
      createdAt,
      updatedAt,
    });

    const result = await getUserByIdService.execute(userId);

    expect(usersRepositoryMock.findById).toHaveBeenCalledWith(userId);
    expect(result).toEqual({
      id: userId,
      name: 'Carlos Silva',
      email: 'carlos@email.com',
      createdAt,
      updatedAt,
    });
    expect(result).not.toHaveProperty('password');
  });

  it('deve lançar NotFoundError quando nenhum usuário for encontrado para o id', async () => {
    const userId = '550e8400-e29b-41d4-a716-446655440099';
    usersRepositoryMock.findById.mockResolvedValue(null);

    const promise = getUserByIdService.execute(userId);

    await expect(promise).rejects.toThrow(NotFoundError);
    await expect(promise).rejects.toThrow('Usuário não encontrado.');
    expect(usersRepositoryMock.findById).toHaveBeenCalledWith(userId);
  });

  it('deve propagar o erro caso o repositório falhe na consulta por id', async () => {
    const userId = '550e8400-e29b-41d4-a716-446655440000';
    usersRepositoryMock.findById.mockRejectedValue(new Error('Falha ao consultar usuário por id'));

    await expect(getUserByIdService.execute(userId)).rejects.toThrow(
      'Falha ao consultar usuário por id',
    );
  });
});
