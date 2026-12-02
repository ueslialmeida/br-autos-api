import type { UpdateEngineDTO } from '@modules/engines/dtos/index';
import type { EnginesRepository } from '@modules/engines/repositories/engines.repository';
import { NotFoundError } from '@shared/errors/AppError';

export class UpdateEngineService {
  constructor(private readonly repository: EnginesRepository) {}

  async execute(id: string, engine: UpdateEngineDTO) {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError('Motor não encontrado.');
    }
    return await this.repository.update(id, engine);
  }
}
