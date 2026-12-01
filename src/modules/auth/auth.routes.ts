import { AuthController } from '@modules/auth/auth.controller';
import { LoginService } from '@modules/auth/services/index';
import { UsersRepository } from '@modules/users/repositories/users.repository';
import { GetUserByEmailService } from '@modules/users/services/index';
import { Router } from 'express';

const authRouter = Router();

const jwtSecret = process.env.JWT_SECRET;
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '1h';

if (!jwtSecret) {
  throw new Error('JWT_SECRET não configurado nas variáveis de ambiente');
}

const usersRepository = new UsersRepository();
const getUserByEmailService = new GetUserByEmailService(usersRepository);
const loginService = new LoginService(getUserByEmailService, jwtSecret, jwtExpiresIn);
const authController = new AuthController(loginService);

authRouter.post('/login', (req, res) => authController.login(req, res));

export { authRouter };
