import { bearerAuth, registry } from '@docs/registry';
import { z } from 'zod';

// Schema espelhado sem z.preprocess para o gerador OpenAPI inferir string/email limpo
const createUserDocBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 caracteres')
    .max(255, 'O nome deve ter no máximo 255 caracteres'),
  email: z.string().email('E-mail inválido').max(255, 'O e-mail deve ter no máximo 255 caracteres'),
  password: z
    .string()
    .min(8, 'A senha deve ter pelo menos 8 caracteres')
    .max(128, 'A senha deve ter no máximo 128 caracteres'),
});

const sampleUser = {
  id: '880e8400-e29b-41d4-a716-446655440003',
  name: 'Carlos Silva',
  email: 'carlos.silva@exemplo.com',
  createdAt: '2026-12-02T20:00:00.000Z',
  updatedAt: '2026-12-02T20:00:00.000Z',
};

const sampleUsersList = [
  sampleUser,
  {
    id: '880e8400-e29b-41d4-a716-446655440004',
    name: 'Ana Souza',
    email: 'ana.souza@exemplo.com',
    createdAt: '2026-12-02T20:05:00.000Z',
    updatedAt: '2026-12-02T20:05:00.000Z',
  },
];

// POST /users
registry.registerPath({
  method: 'post',
  path: '/users',
  tags: ['Users'],
  summary: 'Cadastra um novo usuário',
  security: [{ [bearerAuth.name]: [] }],
  request: {
    body: {
      required: true,
      content: {
        'application/json': {
          schema: createUserDocBodySchema,
          example: {
            name: 'Carlos Silva',
            email: 'carlos.silva@exemplo.com',
            password: 'senhaSegura123',
          },
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Usuário criado com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: sampleUser,
          },
        },
      },
    },
    400: { description: 'Dados inválidos na requisição' },
    401: { description: 'Não autenticado (token JWT ausente ou inválido)' },
    409: { description: 'E-mail já cadastrado' },
  },
});

// GET /users
registry.registerPath({
  method: 'get',
  path: '/users',
  tags: ['Users'],
  summary: 'Lista todos os usuários',
  security: [{ [bearerAuth.name]: [] }],
  responses: {
    200: {
      description: 'Lista de usuários retornada com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: sampleUsersList,
          },
        },
      },
    },
    401: { description: 'Não autenticado (token JWT ausente ou inválido)' },
  },
});
