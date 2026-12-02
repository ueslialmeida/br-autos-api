import { CreateManufacturerDTO } from '@modules/manufacturers/dtos/index';
import { ManufacturersRepository } from '@modules/manufacturers/repositories/manufacturers.repository';
import { ConflictError } from '@shared/errors/AppError';

export class CreateManufacturerService {
  constructor(private readonly repository: ManufacturersRepository) {}

  async execute(manufacturer: CreateManufacturerDTO) {
    // Domain rule: avoid duplicated manufacturer names
    const existing = await this.repository.findByName?.(manufacturer.name);

    if (existing) {
      throw new ConflictError('Fabricante já cadastrado com este nome.');
    }

    return await this.repository.create(manufacturer);
  }
}
