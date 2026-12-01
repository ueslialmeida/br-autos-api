import {
  CreateManufacturerService,
  DeleteManufacturerService,
  GetManufacturerByIdService,
  GetManufacturerByNameService,
  ListManufacturerService,
  UpdateManufacturerService,
} from '@modules/manufacturers/services/index';
import { authMiddleware } from '@shared/http/middlewares/auth.middleware';
import { Router } from 'express';

import { ManufacturersController } from './manufacturers.controller';
import { ManufacturersRepository } from './repositories/manufacturers.repository';

const repository = new ManufacturersRepository();

const createManufacturerService = new CreateManufacturerService(repository);
const listManufacturerService = new ListManufacturerService(repository);
const getManufacturerByIdService = new GetManufacturerByIdService(repository);
const getManufacturerByNameService = new GetManufacturerByNameService(repository);
const updateManufacturerService = new UpdateManufacturerService(repository);
const deleteManufacturerService = new DeleteManufacturerService(repository);

const controller = new ManufacturersController(
  createManufacturerService,
  listManufacturerService,
  getManufacturerByIdService,
  getManufacturerByNameService,
  updateManufacturerService,
  deleteManufacturerService,
);

const manufacturersRouter = Router();

manufacturersRouter.post('/', authMiddleware, (req, res) => controller.create(req, res));
manufacturersRouter.get('/', (req, res) => controller.list(req, res));
manufacturersRouter.get('/:id', (req, res) => controller.getById(req, res));
manufacturersRouter.get('/name/:name', (req, res) => controller.getByName(req, res));
manufacturersRouter.patch('/:id', authMiddleware, (req, res) => controller.update(req, res));
manufacturersRouter.delete('/:id', authMiddleware, (req, res) => controller.delete(req, res));

export { manufacturersRouter };
