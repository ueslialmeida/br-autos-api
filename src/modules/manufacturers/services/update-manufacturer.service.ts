import { UpdateManufacturerDTO } from '@modules/manufacturers/dtos/index';
import { ManufacturersRepository } from '@modules/manufacturers/repositories/manufacturers.repository';
import { NotFoundError } from '@shared/errors/AppError';

export class UpdateManufacturerService {
  constructor(private readonly repository: ManufacturersRepository) {}

  async execute(id: string, manufacturer: UpdateManufacturerDTO) {
    const existing = await this.repository.findById(id);

    if (!existing) {
      throw new NotFoundError('Fabricante não encontrado.');
    }

    return await this.repository.update(id, manufacturer);
  }
}
