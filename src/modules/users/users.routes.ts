import { UsersRepository } from '@modules/users/repositories/users.repository';
import { CreateUserService, ListUserService } from '@modules/users/services/index';
import { UsersController } from '@modules/users/users.controller';
import { authMiddleware } from '@shared/http/middlewares/auth.middleware';
import { Router } from 'express';

const usersRouter = Router();

const usersRepository = new UsersRepository();
const createUserService = new CreateUserService(usersRepository);
const listUserService = new ListUserService(usersRepository);
const usersController = new UsersController(createUserService, listUserService);

usersRouter.post('/', authMiddleware, (req, res) => usersController.create(req, res));
usersRouter.get('/', authMiddleware, (req, res) => usersController.list(req, res));

export { usersRouter };
