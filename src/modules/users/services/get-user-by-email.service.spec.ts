import { UsersRepository } from '@modules/users/repositories/users.repository';
import { User } from '@modules/users/users.schema';

import { GetUserByEmailService } from './get-user-by-email.service';

describe('GetUserByEmailService', () => {
  let getUserByEmailService: GetUserByEmailService;
  let usersRepositoryMock: jest.Mocked<Pick<UsersRepository, 'findByEmail'>>;

  beforeEach(() => {
    jest.clearAllMocks();

    usersRepositoryMock = {
      findByEmail: jest.fn(),
    };

    getUserByEmailService = new GetUserByEmailService(
      usersRepositoryMock as unknown as UsersRepository,
    );
  });

  it('deve retornar o usuário quando encontrado pelo e-mail', async () => {
    const email = 'moderador@email.com';
    const expectedUser: User = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Moderador',
      email,
      password: '$2b$12$hashedpasswordvalue',
      createdAt: new Date('2026-11-30T10:00:00.000Z'),
      updatedAt: new Date('2026-11-30T10:00:00.000Z'),
    };

    usersRepositoryMock.findByEmail.mockResolvedValue(expectedUser);

    const result = await getUserByEmailService.execute(email);

    expect(usersRepositoryMock.findByEmail).toHaveBeenCalledWith(email);
    expect(result).toEqual(expectedUser);
  });

  it('deve retornar null quando nenhum usuário for encontrado para o e-mail', async () => {
    const email = 'inexistente@email.com';
    usersRepositoryMock.findByEmail.mockResolvedValue(null);

    const result = await getUserByEmailService.execute(email);

    expect(usersRepositoryMock.findByEmail).toHaveBeenCalledWith(email);
    expect(result).toBeNull();
  });

  it('deve propagar o erro caso o repositório falhe na consulta', async () => {
    const email = 'erro@email.com';
    usersRepositoryMock.findByEmail.mockRejectedValue(new Error('Falha na conexão com o banco'));

    await expect(getUserByEmailService.execute(email)).rejects.toThrow(
      'Falha na conexão com o banco',
    );
  });
});
