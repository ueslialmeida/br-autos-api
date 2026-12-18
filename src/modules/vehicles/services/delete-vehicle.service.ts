import { VehiclesRepository } from '@modules/vehicles/repositories/vehicles.repository';
import { NotFoundError } from '@shared/errors/AppError';

export class DeleteVehicleService {
  constructor(private readonly repository: VehiclesRepository) {}

  async execute(id: string) {
    const deleted = await this.repository.delete(id);

    if (!deleted) {
      throw new NotFoundError('Veículo não encontrado.');
    }
  }
}
