import { toUserResponseDTO, UserResponseDTO } from '@modules/users/dtos/index';
import { UsersRepository } from '@modules/users/repositories/users.repository';
import { NotFoundError } from '@shared/errors/AppError';

export class GetUserByIdService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute(id: string): Promise<UserResponseDTO> {
    const user = await this.usersRepository.findById(id);

    if (!user) {
      throw new NotFoundError('Usuário não encontrado.');
    }

    return toUserResponseDTO(user);
  }
}
