import { z } from 'zod';

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 characteres')
    .max(255, 'O nome deve ter no máximo 255 caracteres'),
  email: z.preprocess(
    (val) => (typeof val === 'string' ? val.trim().toLowerCase() : val),
    z.email('E-mail inválido').max(255, 'O e-mail deve ter no máximo 255 caracteres'),
  ),
  password: z
    .string()
    .min(8, 'A senha deve ter pelo menos 8 caracteres')
    .max(128, 'A senha deve ter no máximo 128 caracteres'),
});

export type CreateUserDTO = z.infer<typeof createUserSchema>;
