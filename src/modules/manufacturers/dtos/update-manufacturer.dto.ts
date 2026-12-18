import { z } from 'zod';

import { createManufacturerSchema } from './create-manufacturer.dto';

export const updateManufacturerSchema = createManufacturerSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Informe ao menos um campo para atualizar');

export type UpdateManufacturerDTO = z.infer<typeof updateManufacturerSchema>;
