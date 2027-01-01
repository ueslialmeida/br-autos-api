import { db } from '@config/database';
import logger from '@config/logger';
import { createUserSchema } from '@modules/users/dtos/index';
import { UsersRepository } from '@modules/users/repositories/users.repository';
import { CreateUserService } from '@modules/users/services/index';
import { ConflictError } from '@shared/errors/AppError';
import { ZodError } from 'zod';

// POST /users requires a token, so the first user has to be created outside the API.
const createAdmin = async () => {
  try {
    const data = createUserSchema.parse({
      name: process.env.ADMIN_NAME || 'Administrador',
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });

    await new CreateUserService(new UsersRepository()).execute(data);
    logger.info('✅ Admin user created successfully.');
  } catch (error) {
    if (error instanceof ConflictError) {
      logger.info('ℹ️  Admin user already exists, nothing to do.');
      return;
    }

    if (error instanceof ZodError) {
      logger.error('❌ Check ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD', {
        issues: error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`),
      });
    } else {
      logger.error('❌ Error creating admin user', { error: String(error) });
    }
    process.exitCode = 1;
  } finally {
    await db.$client.end();
  }
};

createAdmin();
