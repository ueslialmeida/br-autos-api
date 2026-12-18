import { z } from 'zod';

export const createVehicleSchema = z.object({
  model: z
    .string()
    .min(1, 'O modelo do veículo deve ter pelo menos 1 caractere')
    .max(255, 'O modelo do veículo deve ter no máximo 255 caracteres'),
  generation: z
    .number()
    .int('A geração do veículo deve ser um número inteiro')
    .min(1, 'A geração do veículo deve ser um número inteiro positivo'),
  manufacturerId: z.uuid('O ID do fabricante deve ser um UUID válido'),
  engineId: z.uuid('O ID do motor deve ser um UUID válido'),
  power: z
    .number()
    .int('A potência do veículo deve ser um número inteiro')
    .positive('A potência do veículo deve ser um número positivo'),
  torque: z.number().positive('O torque do veículo deve ser um número positivo'),
  layout: z
    .string()
    .min(1, 'O layout do motor no veículo deve ter pelo menos 1 caractere')
    .max(50, 'O layout do motor no veículo deve ter no máximo 50 caracteres'),
  category: z
    .string()
    .min(1, 'A categoria do veículo deve ter pelo menos 1 caractere')
    .max(255, 'A categoria do veículo deve ter no máximo 255 caracteres'),
  bodyType: z
    .string()
    .min(1, 'O tipo de carroceria do veículo deve ter pelo menos 1 caractere')
    .max(255, 'O tipo de carroceria do veículo deve ter no máximo 255 caracteres'),
  manufacturingPeriodStart: z
    .number('A data de início do período de fabricação do veículo deve ser uma data válida')
    .int('A data de início do período de fabricação do veículo deve ser um número inteiro')
    .min(
      1900,
      'A data de início do período de fabricação do veículo deve ser maior ou igual a 1900',
    )
    .max(
      2100,
      'A data de início do período de fabricação do veículo deve ser menor ou igual a 2100',
    )
    .nullish(),
  manufacturingPeriodEnd: z
    .number('A data de término do período de fabricação do veículo deve ser uma data válida')
    .int('A data de término do período de fabricação do veículo deve ser um número inteiro')
    .min(
      1900,
      'A data de término do período de fabricação do veículo deve ser maior ou igual a 1900',
    )
    .max(
      2100,
      'A data de término do período de fabricação do veículo deve ser menor ou igual a 2100',
    )
    .nullish(),
  image: z
    .url('A imagem do veículo deve ser uma URL válida')
    .max(255, 'A URL da imagem do veículo deve ter no máximo 255 caracteres')
    .nullish(),
  description: z.string().nullish(),
});

export type CreateVehicleDTO = z.infer<typeof createVehicleSchema>;
