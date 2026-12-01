import { UsersRepository } from '@modules/users/repositories/users.repository';
import { CreateUserService, GetUserByIdService } from '@modules/users/services/index';
import { UsersController } from '@modules/users/users.controller';
import { authMiddleware } from '@shared/http/middlewares/auth.middleware';
import { Router } from 'express';

const usersRouter = Router();

const usersRepository = new UsersRepository();
const createUserService = new CreateUserService(usersRepository);
const getUserByIdService = new GetUserByIdService(usersRepository);
const usersController = new UsersController(createUserService, getUserByIdService);

usersRouter.post('/', authMiddleware, (req, res) => usersController.create(req, res));
usersRouter.get('/:id', (req, res) => usersController.getById(req, res));

export { usersRouter };
