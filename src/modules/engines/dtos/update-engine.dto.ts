import { z } from 'zod';

import { createEngineSchema } from './create-engine.dto';

export const updateEngineSchema = createEngineSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Informe ao menos um campo para atualizar');

export type UpdateEngineDTO = z.infer<typeof updateEngineSchema>;
