import { z } from 'zod';

import { createVehicleSchema } from './create-vehicle.dto';

export const updateVehicleSchema = createVehicleSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Informe ao menos um campo para atualizar');

export type UpdateVehicleDTO = z.infer<typeof updateVehicleSchema>;
