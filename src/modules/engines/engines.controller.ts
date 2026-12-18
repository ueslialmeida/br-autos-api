import { createEngineSchema, updateEngineSchema } from '@modules/engines/dtos/index';
import {
  CreateEngineService,
  DeleteEngineService,
  GetEngineByCodeService,
  GetEngineByIdService,
  GetEngineByManufacturerIdService,
  GetEngineByManufacturerNameService,
  ListEngineService,
  UpdateEngineService,
} from '@modules/engines/services/index';
import { paginationQuerySchema } from '@shared/utils/pagination';
import { Request, Response } from 'express';
import { z } from 'zod';

const idParamSchema = z.object({
  id: z.uuid().min(1, 'ID é obrigatório'),
});

const codeParamSchema = z.object({
  code: z.string().min(1, 'Código é obrigatório'),
});

const manufacturerIdParamSchema = z.object({
  manufacturerId: z.uuid().min(1, 'ID do fabricante é obrigatório'),
});

const manufacturerNameParamSchema = z.object({
  manufacturerName: z.string().min(1, 'Nome do fabricante é obrigatório'),
});

const listEnginesQuerySchema = paginationQuerySchema.extend({
  code: z.string().min(1).optional(),
  fuelType: z.string().min(1).optional(),
  aspiration: z.string().min(1).optional(),
  manufacturerId: z.uuid().optional(),
  manufacturerName: z.string().min(1).optional(),
  sortBy: z.enum(['code', 'displacement', 'createdAt']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

export class EnginesController {
  constructor(
    private readonly createEngineService: CreateEngineService,
    private readonly listEngineService: ListEngineService,
    private readonly getEngineByIdService: GetEngineByIdService,
    private readonly getEngineByCodeService: GetEngineByCodeService,
    private readonly getEngineByManufacturerIdService: GetEngineByManufacturerIdService,
    private readonly getEngineByManufacturerNameService: GetEngineByManufacturerNameService,
    private readonly updateEngineService: UpdateEngineService,
    private readonly deleteEngineService: DeleteEngineService,
  ) {}

  async create(req: Request, res: Response): Promise<void> {
    const data = createEngineSchema.parse(req.body);
    const engine = await this.createEngineService.execute(data);

    res.status(201).json({
      status: 'success',
      data: engine,
    });
  }

  async list(req: Request, res: Response): Promise<void> {
    const query = listEnginesQuerySchema.parse(req.query);

    const result = await this.listEngineService.execute(
      {
        code: query.code,
        fuelType: query.fuelType,
        aspiration: query.aspiration,
        manufacturerId: query.manufacturerId,
        manufacturerName: query.manufacturerName,
      },
      {
        page: query.page,
        limit: query.limit,
        sortBy: query.sortBy,
        order: query.order,
      },
    );

    res.status(200).json({
      status: 'success',
      data: result.data,
      pagination: result.pagination,
    });
  }

  async getById(req: Request, res: Response): Promise<void> {
    const { id } = idParamSchema.parse(req.params);
    const engine = await this.getEngineByIdService.execute(id);

    res.status(200).json({
      status: 'success',
      data: engine,
    });
  }

  async getByCode(req: Request, res: Response): Promise<void> {
    const { code } = codeParamSchema.parse(req.params);
    const engine = await this.getEngineByCodeService.execute(code);

    res.status(200).json({
      status: 'success',
      data: engine,
    });
  }

  async getByManufacturerId(req: Request, res: Response): Promise<void> {
    const { manufacturerId } = manufacturerIdParamSchema.parse(req.params);
    const engines = await this.getEngineByManufacturerIdService.execute(manufacturerId);

    res.status(200).json({
      status: 'success',
      data: engines,
    });
  }

  async getByManufacturerName(req: Request, res: Response): Promise<void> {
    const { manufacturerName } = manufacturerNameParamSchema.parse(req.params);
    const engines = await this.getEngineByManufacturerNameService.execute(manufacturerName);

    res.status(200).json({
      status: 'success',
      data: engines,
    });
  }

  async update(req: Request, res: Response): Promise<void> {
    const { id } = idParamSchema.parse(req.params);
    const data = updateEngineSchema.parse(req.body);
    const engine = await this.updateEngineService.execute(id, data);

    res.status(200).json({
      status: 'success',
      data: engine,
    });
  }

  async delete(req: Request, res: Response): Promise<void> {
    const { id } = idParamSchema.parse(req.params);
    await this.deleteEngineService.execute(id);

    res.status(204).send();
  }
}
