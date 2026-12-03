import { toUserResponseDTO, UserResponseDTO } from '@modules/users/dtos/index';
import { UsersRepository } from '@modules/users/repositories/users.repository';

export class ListUserService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute(): Promise<UserResponseDTO[]> {
    const users = await this.usersRepository.findAll();
    return users.map(toUserResponseDTO);
  }
}
