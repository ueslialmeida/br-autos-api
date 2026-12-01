import dotenv from 'dotenv';
import { z } from 'zod';

// Load variables from the .env file
dotenv.config();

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
  console.error('❌ Variáveis de ambiente inválidas:');
  console.error(JSON.stringify(z.treeifyError(_env.error), null, 2));

  throw new Error('Variáveis de ambiente inválidas. Corrija o arquivo .env e reinicie o servidor.');
}

export const env = _env.data;
