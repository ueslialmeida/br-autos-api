import { z } from 'zod';

import { createVehicleSchema } from '../../modules/vehicles/dtos/create-vehicle.dto';
import { bearerAuth, registry } from '../registry';

const idParamSchema = z.object({
  id: z.uuid('O ID deve ser um UUID válido'),
});

const vehicleQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  manufacturingPeriod: z
    .string()
    .regex(/^\d{4}(-\d{4})?$/, 'Use o formato AAAA ou AAAA-AAAA')
    .optional(),
  startYear: z.coerce.number().int().min(1900).max(2100).optional(),
  endYear: z.coerce.number().int().min(1900).max(2100).optional(),
  model: z.string().min(1).optional(),
  manufacturerId: z.uuid().optional(),
  manufacturerName: z.string().min(1).optional(),
  engineId: z.uuid().optional(),
  engineCode: z.string().min(1).optional(),
  sortBy: z
    .enum(['model', 'generation', 'power', 'torque', 'manufacturingPeriodStart', 'createdAt'])
    .optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

const updateVehicleBodySchema = createVehicleSchema.partial();

const sampleVehicle = {
  id: '770e8400-e29b-41d4-a716-446655440002',
  model: 'Cobalt LTZ',
  generation: 1,
  manufacturerId: '550e8400-e29b-41d4-a716-446655440000',
  engineId: '660e8400-e29b-41d4-a716-446655440001',
  power: 111,
  torque: 17.7,
  layout: 'Transversal dianteiro',
  category: 'Sedan',
  bodyType: 'Sedã',
  manufacturingPeriodStart: 2018,
  manufacturingPeriodEnd: 2020,
  image: 'https://exemplo.com/cobalt-ltz.jpg',
  description: 'Versão LTZ 1.8',
};

// POST /vehicles
registry.registerPath({
  method: 'post',
  path: '/vehicles',
  tags: ['Vehicles'],
  summary: 'Cadastra um novo veículo',
  security: [{ [bearerAuth.name]: [] }],
  request: {
    body: {
      required: true,
      content: {
        'application/json': {
          schema: createVehicleSchema,
          example: {
            model: 'Cobalt LTZ',
            generation: 1,
            manufacturerId: '550e8400-e29b-41d4-a716-446655440000',
            engineId: '660e8400-e29b-41d4-a716-446655440001',
            power: 111,
            torque: 17.7,
            layout: 'Transversal dianteiro',
            category: 'Sedan',
            bodyType: 'Sedã',
            manufacturingPeriodStart: 2018,
            manufacturingPeriodEnd: 2020,
            image: 'https://exemplo.com/cobalt-ltz.jpg',
            description: 'Versão LTZ 1.8',
          },
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Veículo criado com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: sampleVehicle,
          },
        },
      },
    },
    400: { description: 'Dados inválidos na requisição' },
    401: { description: 'Não autenticado (token JWT ausente ou inválido)' },
    409: { description: 'Veículo já cadastrado' },
  },
});

// GET /vehicles
registry.registerPath({
  method: 'get',
  path: '/vehicles',
  tags: ['Vehicles'],
  summary: 'Lista veículos com filtros, ordenação e paginação',
  request: {
    query: vehicleQuerySchema,
  },
  responses: {
    200: {
      description: 'Lista de veículos retornada com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: [sampleVehicle],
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

// GET /vehicles/{id}
registry.registerPath({
  method: 'get',
  path: '/vehicles/{id}',
  tags: ['Vehicles'],
  summary: 'Busca um veículo pelo ID',
  request: {
    params: idParamSchema,
  },
  responses: {
    200: {
      description: 'Veículo encontrado',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: sampleVehicle,
          },
        },
      },
    },
    400: { description: 'ID inválido' },
    404: { description: 'Veículo não encontrado' },
  },
});

// GET /vehicles/manufacturer/id/{id}
registry.registerPath({
  method: 'get',
  path: '/vehicles/manufacturer/id/{id}',
  tags: ['Vehicles'],
  summary: 'Lista veículos por ID do fabricante',
  request: {
    params: idParamSchema,
  },
  responses: {
    200: {
      description: 'Veículos do fabricante retornados com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: [sampleVehicle],
          },
        },
      },
    },
    400: { description: 'ID do fabricante inválido' },
    404: { description: 'Fabricante não encontrado' },
  },
});

// GET /vehicles/engine/id/{id}
registry.registerPath({
  method: 'get',
  path: '/vehicles/engine/id/{id}',
  tags: ['Vehicles'],
  summary: 'Lista veículos por ID do motor',
  request: {
    params: idParamSchema,
  },
  responses: {
    200: {
      description: 'Veículos do motor retornados com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: [sampleVehicle],
          },
        },
      },
    },
    400: { description: 'ID do motor inválido' },
    404: { description: 'Motor não encontrado' },
  },
});

// PATCH /vehicles/{id}
registry.registerPath({
  method: 'patch',
  path: '/vehicles/{id}',
  tags: ['Vehicles'],
  summary: 'Atualiza parcialmente um veículo',
  security: [{ [bearerAuth.name]: [] }],
  request: {
    params: idParamSchema,
    body: {
      required: true,
      content: {
        'application/json': {
          schema: updateVehicleBodySchema,
          example: {
            description: 'Versão LTZ 1.8 atualizada',
          },
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Veículo atualizado com sucesso',
      content: {
        'application/json': {
          example: {
            status: 'success',
            data: {
              ...sampleVehicle,
              description: 'Versão LTZ 1.8 atualizada',
            },
          },
        },
      },
    },
    400: { description: 'Dados ou ID inválidos' },
    401: { description: 'Não autenticado (token JWT ausente ou inválido)' },
    404: { description: 'Veículo não encontrado' },
  },
});

// DELETE /vehicles/{id}
registry.registerPath({
  method: 'delete',
  path: '/vehicles/{id}',
  tags: ['Vehicles'],
  summary: 'Remove um veículo pelo ID',
  security: [{ [bearerAuth.name]: [] }],
  request: {
    params: idParamSchema,
  },
  responses: {
    204: {
      description: 'Veículo removido com sucesso',
    },
    400: { description: 'ID inválido' },
    401: { description: 'Não autenticado (token JWT ausente ou inválido)' },
    404: { description: 'Veículo não encontrado' },
  },
});
