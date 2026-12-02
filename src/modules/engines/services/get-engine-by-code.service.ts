import { EnginesRepository } from '@modules/engines/repositories/engines.repository';
import { NotFoundError } from '@shared/errors/AppError';

export class GetEngineByCodeService {
  constructor(private readonly repository: EnginesRepository) {}

  async execute(code: string) {
    const engine = await this.repository.findByCode(code);
    if (!engine) {
      throw new NotFoundError('Motor não encontrado.');
    }
    return engine;
  }
}
