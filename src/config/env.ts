import dotenv from 'dotenv';
import { z } from 'zod';

import logger from './logger';

// Load variables from the .env file
dotenv.config({ quiet: true });

const envSchema = z.object({
  // Exec env
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // API port
  PORT: z.coerce.number().default(3333),

  // PostgreSQL
  DATABASE_URL: z.url(''),

  // Secret and expiration for the JWT
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET deve ter pelo menos 32 caracteres para segurança adequada'),
  JWT_EXPIRES_IN: z.string().min(1).default('1h'),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  logger.error('❌ Variáveis de ambiente inválidas', { errors: z.treeifyError(_env.error) });

  throw new Error('Variáveis de ambiente inválidas. Corrija o arquivo .env e reinicie o servidor.');
}

export const env = _env.data;
