import { createUserSchema } from '@modules/users/dtos/index';
import { CreateUserService, ListUserService } from '@modules/users/services/index';
import { Request, Response } from 'express';

export class UsersController {
  constructor(
    private readonly createUserService: CreateUserService,
    private readonly listUserService: ListUserService,
  ) {}

  async create(req: Request, res: Response): Promise<void> {
    const data = createUserSchema.parse(req.body);
    const user = await this.createUserService.execute(data);

    res.status(201).json({
      status: 'success',
      data: user,
    });
  }

  async list(_req: Request, res: Response): Promise<void> {
    const users = await this.listUserService.execute();
    res.status(200).json({
      status: 'success',
      data: users,
    });
  }
}
