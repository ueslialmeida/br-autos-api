import { z } from 'zod';

export interface LoginResponseDTO {
  accessToken: string;
  tokenType: 'Bearer';
}

export const loginSchema = z.object({
  email: z.preprocess(
    (val) => (typeof val === 'string' ? val.trim().toLowerCase() : val),
    z.email('E-mail inválido'),
  ),
  password: z.string().min(1, 'A senha é obrigatória'),
});

export type LoginDTO = z.infer<typeof loginSchema>;
