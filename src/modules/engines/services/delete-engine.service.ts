import { EnginesRepository } from '@modules/engines/repositories/engines.repository';
import { NotFoundError } from '@shared/errors/AppError';

export class DeleteEngineService {
  constructor(private readonly repository: EnginesRepository) {}

  async execute(id: string) {
    const deleted = await this.repository.delete(id);
    if (!deleted) {
      throw new NotFoundError('Motor não encontrado.');
    }
  }
}
