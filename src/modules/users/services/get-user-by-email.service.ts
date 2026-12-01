import { UsersRepository } from '@modules/users/repositories/users.repository';
import { User } from '@modules/users/users.schema';

export class GetUserByEmailService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }
}
