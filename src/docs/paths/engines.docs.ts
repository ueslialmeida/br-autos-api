import { bearerAuth, registry } from '@docs/registry';
import { createEngineSchema } from '@modules/engines/dtos/index';
import { z } from 'zod';

const idParamSchema = z.object({
  id: z.uuid('O ID deve ser um UUID válido'),
});

const codeParamSchema = z.object({
  code: z.string().min(1, 'Código é obrigatório'),
});

const manufacturerIdParamSchema = z.object({
  manufacturerId: z.uuid('O ID do fabricante deve ser um UUID válido'),
});

const manufacturerNameParamSchema = z.object({
  manufacturerName: z.string().min(1, 'Nome do fabricante é obrigatório'),
});

const engineQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  code: z.string().min(1).optional(),
  fuelType: z.string().min(1).optional(),
  aspiration: z.string().min(1).optional(),
  manufacturerId: z.uuid().optional(),
  manufacturerName: z.string().min(1).optional(),
  sortBy: z.enum(['code', 'displacement', 'power', 'torque', 'createdAt']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

const updateEngineBodySchema = createEngineSchema.partial();

const sampleEngine = {
  id: '660e8400-e29b-41d4-a716-446655440001',
  code: 'ECOTEC 1.8 8V',
  displacement: 1.8,
  power: 111,
  torque: 17.7,
  fuelType: 'Flex',
  valves: 8,
  cylinders: 4,
  synchronism: 'Correia dentada',
  aspiration: 'Aspirado natural',
  layout: 'Transversal dianteiro',
  manufacturerId: '550e8400-e29b-41d4-a716-446655440000',
};

// POST /engines
registry.registerPath({
  method: 'post',
  path: '/engines',
  tags: ['Engines'],
  summary: 'Cadastra um novo motor',
  security: [{ [bearerAuth.name]: [] }],
  request: {
    body: {
      required: true,
      content: {
        'application/json': {
          schema: createEngineSchema,
          example: {
            code: 'ECOTEC 1.8 8V',
            displacement: 1.8,
            power: 111,
            torque: 17.7,
            fuelType: 'Flex',
            valves: 8,
            cylinders: 4,
            synchronism: 'Correia dentada',
            aspiration: 'Aspirado natural',
            layout: 'Transversal dianteiro',
            manufacturerId: '550e8400-e29b-41d4-a716-446655440000',
          },
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Motor cadastrado com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: sampleEngine,
          },
        },
      },
    },
    400: { description: 'Dados inválidos na requisição' },
    401: { description: 'Não autenticado (token JWT ausente ou inválido)' },
    409: { description: 'Motor já cadastrado' },
  },
});

// GET /engines
registry.registerPath({
  method: 'get',
  path: '/engines',
  tags: ['Engines'],
  summary: 'Lista motores com filtros, ordenação e paginação',
  request: {
    query: engineQuerySchema,
  },
  responses: {
    200: {
      description: 'Lista de motores retornada com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: [sampleEngine],
            pagination: {
              page: 1,
              limit: 10,
              total: 1,
              totalPages: 1,
            },
          },
        },
      },
    },
    400: { description: 'Parâmetros de consulta inválidos' },
  },
});

// GET /engines/{id}
registry.registerPath({
  method: 'get',
  path: '/engines/{id}',
  tags: ['Engines'],
  summary: 'Busca um motor pelo ID',
  request: {
    params: idParamSchema,
  },
  responses: {
    200: {
      description: 'Motor encontrado',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: sampleEngine,
          },
        },
      },
    },
    400: { description: 'ID inválido' },
    404: { description: 'Motor não encontrado' },
  },
});

// GET /engines/{code}
registry.registerPath({
  method: 'get',
  path: '/engines/{code}',
  tags: ['Engines'],
  summary: 'Busca um motor pelo código',
  request: {
    params: codeParamSchema,
  },
  responses: {
    200: {
      description: 'Motor encontrado',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: sampleEngine,
          },
        },
      },
    },
    400: { description: 'Código inválido' },
    404: { description: 'Motor não encontrado' },
  },
});

// GET /engines/manufacturer/id/{manufacturerId}
registry.registerPath({
  method: 'get',
  path: '/engines/manufacturer/id/{manufacturerId}',
  tags: ['Engines'],
  summary: 'Lista motores pelo ID do fabricante',
  request: {
    params: manufacturerIdParamSchema,
  },
  responses: {
    200: {
      description: 'Motores do fabricante retornados com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: [sampleEngine],
          },
        },
      },
    },
    400: { description: 'ID do fabricante inválido' },
    404: { description: 'Fabricante não encontrado' },
  },
});

// GET /engines/manufacturer/name/{manufacturerName}
registry.registerPath({
  method: 'get',
  path: '/engines/manufacturer/name/{manufacturerName}',
  tags: ['Engines'],
  summary: 'Lista motores pelo nome do fabricante',
  request: {
    params: manufacturerNameParamSchema,
  },
  responses: {
    200: {
      description: 'Motores do fabricante retornados com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: [sampleEngine],
          },
        },
      },
    },
    400: { description: 'Nome do fabricante inválido' },
    404: { description: 'Fabricante não encontrado' },
  },
});

// PATCH /engines/{id}
registry.registerPath({
  method: 'patch',
  path: '/engines/{id}',
  tags: ['Engines'],
  summary: 'Atualiza parcialmente um motor',
  security: [{ [bearerAuth.name]: [] }],
  request: {
    params: idParamSchema,
    body: {
      required: true,
      content: {
        'application/json': {
          schema: updateEngineBodySchema,
          example: {
            power: 115,
            torque: 18.0,
          },
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Motor atualizado com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: {
              ...sampleEngine,
              power: 115,
              torque: 18.0,
            },
          },
        },
      },
    },
    400: { description: 'Dados ou ID inválidos' },
    401: { description: 'Não autenticado (token JWT ausente ou inválido)' },
    404: { description: 'Motor não encontrado' },
  },
});

// DELETE /engines/{id}
registry.registerPath({
  method: 'delete',
  path: '/engines/{id}',
  tags: ['Engines'],
  summary: 'Remove um motor pelo ID',
  security: [{ [bearerAuth.name]: [] }],
  request: {
    params: idParamSchema,
  },
  responses: {
    204: {
      description: 'Motor removido com sucesso',
    },
    400: { description: 'ID inválido' },
    401: { description: 'Não autenticado (token JWT ausente ou inválido)' },
    404: { description: 'Motor não encontrado' },
  },
});
