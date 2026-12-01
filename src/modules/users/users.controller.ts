import { CreateUserDTO } from '@modules/users/dtos/index';
import { CreateUserService, GetUserByIdService } from '@modules/users/services/index';
import { Request, Response } from 'express';
import { z } from 'zod';

const idParamSchema = z.object({
  id: z.uuid('ID inválido'),
});

export class UsersController {
  constructor(
    private readonly createUserService: CreateUserService,
    private readonly getUserByIdService: GetUserByIdService,
  ) {}

  async create(req: Request, res: Response): Promise<void> {
    const data: CreateUserDTO = req.body;
    const user = await this.createUserService.execute(data);

    res.status(201).json({
      status: 'success',
      data: user,
    });
  }

  async getById(req: Request, res: Response): Promise<void> {
    const { id } = idParamSchema.parse(req.params);
    const user = await this.getUserByIdService.execute(id);

    res.status(200).json({
      status: 'success',
      data: user,
    });
  }
}
