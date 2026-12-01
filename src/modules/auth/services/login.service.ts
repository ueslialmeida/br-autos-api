import { LoginDTO, LoginResponseDTO } from '@modules/auth/dtos/index';
import { GetUserByEmailService } from '@modules/users/services';
import { LoginError } from '@shared/errors/AppError';
import { verifyPassword } from '@shared/utils/password';
import jwt, { SignOptions } from 'jsonwebtoken';

// Hash válido pré-gerado para manter tempo de resposta semelhante quando o e-mail não existe
const DUMMY_HASH = '$2b$12$C9v8mQ7xK2pL4nR6tY1wUe.3aB5cD7eF9gH1iJ3kL5mN7oP9qR1sT';

export interface JwtPayloadData {
  sub: string;
  email: string;
}

export class LoginService {
  constructor(
    private readonly getUserByEmailService: GetUserByEmailService,
    private readonly jwtSecret: string,
    private readonly jwtExpiresIn: string,
  ) {}

  async execute(data: LoginDTO): Promise<LoginResponseDTO> {
    const normalizedEmail = data.email.trim().toLowerCase();
    const user = await this.getUserByEmailService.execute(normalizedEmail);

    const hashToCompare = user?.password ?? DUMMY_HASH;
    const isPasswordValid = await verifyPassword(data.password, hashToCompare);

    if (!user || !isPasswordValid) {
      throw new LoginError('Credenciais inválidas');
    }

    const payload: JwtPayloadData = {
      sub: user.id,
      email: user.email,
    };

    const options: SignOptions = {
      expiresIn: this.jwtExpiresIn as SignOptions['expiresIn'],
    };

    const accessToken = jwt.sign(payload, this.jwtSecret, options);

    return {
      accessToken,
      tokenType: 'Bearer',
    };
  }
}
