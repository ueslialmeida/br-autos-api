import { CreateUserService, GetUserByIdService } from '@modules/users/services/index';
import { ConflictError, NotFoundError } from '@shared/errors/AppError';
import { Request, Response } from 'express';
import { ZodError } from 'zod';

import { UsersController } from './users.controller';

describe('UsersController', () => {
  let usersController: UsersController;
  let createUserServiceMock: jest.Mocked<Pick<CreateUserService, 'execute'>>;
  let getUserByIdServiceMock: jest.Mocked<Pick<GetUserByIdService, 'execute'>>;
  let resMock: jest.Mocked<Pick<Response, 'status' | 'json'>>;

  beforeEach(() => {
    jest.clearAllMocks();

    createUserServiceMock = {
      execute: jest.fn(),
    };

    getUserByIdServiceMock = {
      execute: jest.fn(),
    };

    resMock = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    usersController = new UsersController(
      createUserServiceMock as unknown as CreateUserService,
      getUserByIdServiceMock as unknown as GetUserByIdService,
    );
  });

  describe('create', () => {
    it('deve criar um usuário e retornar status 201 com o envelope padrão', async () => {
      const body = {
        name: 'Carlos Silva',
        email: 'carlos@email.com',
        password: 'MinhaSenhaForte123',
      };

      const createdUser = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: body.name,
        email: body.email,
        createdAt: new Date('2026-11-30T10:00:00.000Z'),
        updatedAt: new Date('2026-11-30T10:00:00.000Z'),
      };

      createUserServiceMock.execute.mockResolvedValue(createdUser);

      const req = { body } as Request;

      await usersController.create(req, resMock as unknown as Response);

      expect(createUserServiceMock.execute).toHaveBeenCalledWith(body);
      expect(resMock.status).toHaveBeenCalledWith(201);
      expect(resMock.json).toHaveBeenCalledWith({
        status: 'success',
        data: createdUser,
      });
    });

    it('deve propagar erro quando o CreateUserService lançar exceção', async () => {
      const body = {
        name: 'Carlos Silva',
        email: 'duplicado@email.com',
        password: 'MinhaSenhaForte123',
      };

      createUserServiceMock.execute.mockRejectedValue(
        new ConflictError('Já existe um usuário cadastrado com este e-mail.'),
      );

      const req = { body } as Request;

      await expect(usersController.create(req, resMock as unknown as Response)).rejects.toThrow(
        ConflictError,
      );

      expect(resMock.status).not.toHaveBeenCalled();
      expect(resMock.json).not.toHaveBeenCalled();
    });
  });

  describe('getById', () => {
    it('deve buscar usuário por id válido e retornar status 200', async () => {
      const userId = '550e8400-e29b-41d4-a716-446655440000';
      const user = {
        id: userId,
        name: 'Carlos Silva',
        email: 'carlos@email.com',
        createdAt: new Date('2026-11-30T10:00:00.000Z'),
        updatedAt: new Date('2026-11-30T10:00:00.000Z'),
      };

      getUserByIdServiceMock.execute.mockResolvedValue(user);

      const req = { params: { id: userId } } as unknown as Request;

      await usersController.getById(req, resMock as unknown as Response);

      expect(getUserByIdServiceMock.execute).toHaveBeenCalledWith(userId);
      expect(resMock.status).toHaveBeenCalledWith(200);
      expect(resMock.json).toHaveBeenCalledWith({
        status: 'success',
        data: user,
      });
    });

    it('deve lançar ZodError quando o id não for um UUID válido', async () => {
      const req = { params: { id: 'nao-e-um-uuid' } } as unknown as Request;

      await expect(usersController.getById(req, resMock as unknown as Response)).rejects.toThrow(
        ZodError,
      );

      expect(getUserByIdServiceMock.execute).not.toHaveBeenCalled();
      expect(resMock.status).not.toHaveBeenCalled();
      expect(resMock.json).not.toHaveBeenCalled();
    });

    it('deve propagar NotFoundError quando o usuário não existir', async () => {
      const userId = '550e8400-e29b-41d4-a716-446655440099';
      getUserByIdServiceMock.execute.mockRejectedValue(
        new NotFoundError('Usuário não encontrado.'),
      );

      const req = { params: { id: userId } } as unknown as Request;

      await expect(usersController.getById(req, resMock as unknown as Response)).rejects.toThrow(
        NotFoundError,
      );

      expect(resMock.status).not.toHaveBeenCalled();
      expect(resMock.json).not.toHaveBeenCalled();
    });
  });
});
