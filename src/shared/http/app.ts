import logger from '@config/logger';
import { openApiDocument } from '@docs/index';
import { authRouter } from '@modules/auth/auth.routes';
import { enginesRouter } from '@modules/engines/engines.routes';
import { manufacturersRouter } from '@modules/manufacturers/manufacturers.routes';
import { usersRouter } from '@modules/users/users.routes';
import { vehiclesRouter } from '@modules/vehicles/vehicles.routes';
import { errorHandler } from '@shared/http/middlewares/error-handler.middleware';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';

const app = express();

// Middlewares
app.use(helmet()); // Security headers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } })); // HTTP request logging

// API routes
app.use('/api/v1/manufacturers', manufacturersRouter);
app.use('/api/v1/engines', enginesRouter);
app.use('/api/v1/vehicles', vehiclesRouter);
app.use('/api/v1/users', usersRouter);
app.use('/api/v1/auth', authRouter);

// Default routes
app.get('/', (_req, res) => {
  logger.info('Received request to root endpoint');
  res.status(200).json({ message: 'Welcome to the BR Autos API' });
});

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.get('/api', (_req, res) => {
  res.status(200).json({ message: 'API is running' });
});

// Documentação Swagger UI e spec JSON
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));
app.get('/api-docs.json', (_req, res) => {
  res.status(200).json(openApiDocument);
});

// Error middleware must be the last middleware
app.use(errorHandler);

export default app;
