import { authMiddleware } from '@shared/http/middlewares/auth.middleware';
import { Router } from 'express';

import { VehiclesRepository } from './repositories/vehicles.repository';
import {
  CreateVehicleService,
  DeleteVehicleService,
  GetVehicleByEngineIdService,
  GetVehicleByIdService,
  GetVehicleByManufacturerIdService,
  ListVehicleService,
  UpdateVehicleService,
} from './services/index';
import { VehiclesController } from './vehicles.controller';

const repository = new VehiclesRepository();

const createVehicleService = new CreateVehicleService(repository);
const listVehicleService = new ListVehicleService(repository);
const getVehicleByIdService = new GetVehicleByIdService(repository);
const getVehicleByManufacturerIdService = new GetVehicleByManufacturerIdService(repository);
const getVehicleByEngineIdService = new GetVehicleByEngineIdService(repository);
const updateVehicleService = new UpdateVehicleService(repository);
const deleteVehicleService = new DeleteVehicleService(repository);

const controller = new VehiclesController(
  createVehicleService,
  listVehicleService,
  getVehicleByIdService,
  getVehicleByManufacturerIdService,
  getVehicleByEngineIdService,
  updateVehicleService,
  deleteVehicleService,
);

const vehiclesRouter = Router();

vehiclesRouter.post('/', authMiddleware, (req, res) => controller.create(req, res));
vehiclesRouter.get('/', (req, res) => controller.list(req, res)); // Atende /vehicles e /vehicles?filtros...
vehiclesRouter.get('/:id', (req, res) => controller.getById(req, res));
vehiclesRouter.get('/manufacturer/id/:id', (req, res) => controller.getByManufacturerId(req, res));
vehiclesRouter.get('/engine/id/:id', (req, res) => controller.getByEngineId(req, res));
vehiclesRouter.patch('/:id', authMiddleware, (req, res) => controller.update(req, res));
vehiclesRouter.delete('/:id', authMiddleware, (req, res) => controller.delete(req, res));

export { vehiclesRouter };
