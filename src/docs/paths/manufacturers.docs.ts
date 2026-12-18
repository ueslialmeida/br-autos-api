import { bearerAuth, registry } from '@docs/registry';
import { createManufacturerSchema } from '@modules/manufacturers/dtos/index';
import { z } from 'zod';

const idParamSchema = z.object({
  id: z.uuid('O ID deve ser um UUID válido'),
});

const nameParamSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
});

const updateManufacturerBodySchema = createManufacturerSchema.partial();

const sampleManufacturer = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Chevrolet',
};

// POST /manufacturers
registry.registerPath({
  method: 'post',
  path: '/manufacturers',
  tags: ['Manufacturers'],
  summary: 'Cadastra um novo fabricante',
  security: [{ [bearerAuth.name]: [] }],
  request: {
    body: {
      required: true,
      content: {
        'application/json': {
          schema: createManufacturerSchema,
          example: {
            name: 'Chevrolet',
          },
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Fabricante criado com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: sampleManufacturer,
          },
        },
      },
    },
    400: { description: 'Dados inválidos na requisição' },
    401: { description: 'Não autenticado (token JWT ausente ou inválido)' },
    409: { description: 'Fabricante já cadastrado' },
  },
});

// GET /manufacturers
registry.registerPath({
  method: 'get',
  path: '/manufacturers',
  tags: ['Manufacturers'],
  summary: 'Lista todos os fabricantes',
  responses: {
    200: {
      description: 'Lista de fabricantes retornada com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: [sampleManufacturer],
          },
        },
      },
    },
  },
});

// GET /manufacturers/{id}
registry.registerPath({
  method: 'get',
  path: '/manufacturers/{id}',
  tags: ['Manufacturers'],
  summary: 'Busca um fabricante pelo ID',
  request: {
    params: idParamSchema,
  },
  responses: {
    200: {
      description: 'Fabricante encontrado',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: sampleManufacturer,
          },
        },
      },
    },
    400: { description: 'ID inválido' },
    404: { description: 'Fabricante não encontrado' },
  },
});

// GET /manufacturers/name/{name}
registry.registerPath({
  method: 'get',
  path: '/manufacturers/name/{name}',
  tags: ['Manufacturers'],
  summary: 'Busca um fabricante pelo nome',
  request: {
    params: nameParamSchema,
  },
  responses: {
    200: {
      description: 'Fabricante encontrado',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: sampleManufacturer,
          },
        },
      },
    },
    400: { description: 'Nome inválido' },
    404: { description: 'Fabricante não encontrado' },
  },
});

// PATCH /manufacturers/{id}
registry.registerPath({
  method: 'patch',
  path: '/manufacturers/{id}',
  tags: ['Manufacturers'],
  summary: 'Atualiza parcialmente um fabricante',
  security: [{ [bearerAuth.name]: [] }],
  request: {
    params: idParamSchema,
    body: {
      required: true,
      content: {
        'application/json': {
          schema: updateManufacturerBodySchema,
          example: {
            name: 'General Motors (Chevrolet)',
          },
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Fabricante atualizado com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: {
              ...sampleManufacturer,
              name: 'General Motors (Chevrolet)',
            },
          },
        },
      },
    },
    400: { description: 'Dados ou ID inválidos' },
    401: { description: 'Não autenticado (token JWT ausente ou inválido)' },
    404: { description: 'Fabricante não encontrado' },
    409: { description: 'Já existe um fabricante com esse nome' },
  },
});

// DELETE /manufacturers/{id}
registry.registerPath({
  method: 'delete',
  path: '/manufacturers/{id}',
  tags: ['Manufacturers'],
  summary: 'Remove um fabricante pelo ID',
  security: [{ [bearerAuth.name]: [] }],
  request: {
    params: idParamSchema,
  },
  responses: {
    204: {
      description: 'Fabricante removido com sucesso',
    },
    400: { description: 'ID inválido' },
    401: { description: 'Não autenticado (token JWT ausente ou inválido)' },
    404: { description: 'Fabricante não encontrado' },
    409: { description: 'Fabricante em uso por motores ou veículos' },
  },
});
