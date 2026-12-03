import { OpenApiGeneratorV31, OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';

export const registry = new OpenAPIRegistry();

// Registra o Bearer Auth para os endpoints protegidos (POST, PUT, DELETE)
export const bearerAuth = registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

export function generateOpenApiDocument() {
  const generator = new OpenApiGeneratorV31(registry.definitions);

  return generator.generateDocument({
    openapi: '3.1.0',
    info: {
      title: 'BR Autos API',
      version: '1.0.0',
      description:
        'API RESTful para catálogo de veículos, motores e montadoras do mercado brasileiro.',
    },
    servers: [
      ...(process.env.API_URL ? [{ url: process.env.API_URL, description: 'Produção' }] : []),
      {
        url: `http://localhost:${process.env.PORT || 3000}/api/v1`,
        description: 'Desenvolvimento local',
      },
    ],
  });
}
