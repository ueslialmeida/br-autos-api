import { loginSchema } from '@modules/auth/dtos/index';
import { LoginService } from '@modules/auth/services/index';
import { Request, Response } from 'express';

export class AuthController {
  constructor(private readonly loginService: LoginService) {}

  async login(req: Request, res: Response): Promise<void> {
    const parsedData = loginSchema.parse(req.body);
    const result = await this.loginService.execute(parsedData);

    res.status(200).json({
      status: 'success',
      data: result,
    });
  }
}
