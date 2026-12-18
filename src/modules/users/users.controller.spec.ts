import { CreateUserService, ListUserService } from '@modules/users/services/index';
import { ConflictError } from '@shared/errors/AppError';
import { Request, Response } from 'express';
import { ZodError } from 'zod';

import { UsersController } from './users.controller';

describe('UsersController', () => {
  let usersController: UsersController;
  let createUserServiceMock: jest.Mocked<Pick<CreateUserService, 'execute'>>;
  let listUserServiceMock: jest.Mocked<Pick<ListUserService, 'execute'>>;
  let resMock: jest.Mocked<Pick<Response, 'status' | 'json'>>;

  beforeEach(() => {
    jest.clearAllMocks();

    createUserServiceMock = {
      execute: jest.fn(),
    };

    listUserServiceMock = {
      execute: jest.fn(),
    };

    resMock = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    usersController = new UsersController(
      createUserServiceMock as unknown as CreateUserService,
      listUserServiceMock as unknown as ListUserService,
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

    it('deve normalizar o e-mail antes de chamar o service', async () => {
      const body = {
        name: 'Carlos Silva',
        email: ' Carlos@Email.com ',
        password: 'MinhaSenhaForte123',
      };

      await usersController.create({ body } as Request, resMock as unknown as Response);

      expect(createUserServiceMock.execute).toHaveBeenCalledWith({
        ...body,
        email: 'carlos@email.com',
      });
    });

    it('deve lançar ZodError quando o body for inválido', async () => {
      const body = { name: 'Carlos Silva', email: 'carlos@email.com', password: 'curta' };

      await expect(
        usersController.create({ body } as Request, resMock as unknown as Response),
      ).rejects.toThrow(ZodError);
      expect(createUserServiceMock.execute).not.toHaveBeenCalled();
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

  describe('list', () => {
    it('deve listar usuários e retornar status 200 com o envelope padrão', async () => {
      const createdAt = new Date('2026-11-30T10:00:00.000Z');
      const updatedAt = new Date('2026-11-30T10:00:00.000Z');

      const users = [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          name: 'Carlos Silva',
          email: 'carlos@email.com',
          createdAt,
          updatedAt,
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          name: 'Ana Souza',
          email: 'ana@email.com',
          createdAt,
          updatedAt,
        },
      ];

      listUserServiceMock.execute.mockResolvedValue(users);

      const req = {} as Request;

      await usersController.list(req, resMock as unknown as Response);

      expect(listUserServiceMock.execute).toHaveBeenCalledTimes(1);
      expect(resMock.status).toHaveBeenCalledWith(200);
      expect(resMock.json).toHaveBeenCalledWith({
        status: 'success',
        data: users,
      });
    });

    it('deve retornar status 200 com array vazio quando não houver usuários', async () => {
      listUserServiceMock.execute.mockResolvedValue([]);

      const req = {} as Request;

      await usersController.list(req, resMock as unknown as Response);

      expect(listUserServiceMock.execute).toHaveBeenCalledTimes(1);
      expect(resMock.status).toHaveBeenCalledWith(200);
      expect(resMock.json).toHaveBeenCalledWith({
        status: 'success',
        data: [],
      });
    });

    it('deve propagar erro quando o ListUserService lançar exceção', async () => {
      listUserServiceMock.execute.mockRejectedValue(new Error('Falha ao listar usuários'));

      const req = {} as Request;

      await expect(usersController.list(req, resMock as unknown as Response)).rejects.toThrow(
        'Falha ao listar usuários',
      );

      expect(resMock.status).not.toHaveBeenCalled();
      expect(resMock.json).not.toHaveBeenCalled();
    });
  });
});
