import { registry } from '@docs/registry';
import { z } from 'zod';

// Schema espelhado sem z.preprocess para o gerador OpenAPI inferir o tipo limpo
const loginDocBodySchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(1, 'A senha é obrigatória'),
});

// POST /auth/login
registry.registerPath({
  method: 'post',
  path: '/auth/login',
  tags: ['Auth'],
  summary: 'Autentica um usuário e retorna o token JWT',
  request: {
    body: {
      required: true,
      content: {
        'application/json': {
          schema: loginDocBodySchema,
          example: {
            email: 'carlos.silva@exemplo.com',
            password: 'senhaSegura123',
          },
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Autenticação realizada com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: {
              accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
              tokenType: 'Bearer',
            },
          },
        },
      },
    },
    400: { description: 'Dados de login inválidos' },
    401: { description: 'Credenciais inválidas' },
  },
});
