import { CreateUserDTO, toUserResponseDTO, UserResponseDTO } from '@modules/users/dtos/index';
import { UsersRepository } from '@modules/users/repositories/users.repository';
import { ConflictError } from '@shared/errors/AppError';
import { hashPassword } from '@shared/utils/password';

export class CreateUserService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute(data: CreateUserDTO): Promise<UserResponseDTO> {
    const existingUser = await this.usersRepository.findByEmail(data.email);

    if (existingUser) {
      throw new ConflictError('Já existe um usuário cadastrado com este e-mail.');
    }

    const passwordHash = await hashPassword(data.password);

    const createdUser = await this.usersRepository.create({
      name: data.name,
      email: data.email,
      password: passwordHash,
    });

    return toUserResponseDTO(createdUser);
  }
}
