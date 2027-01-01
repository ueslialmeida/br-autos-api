import { db } from '@config/database';
import logger from '@config/logger';
import { openApiDocument } from '@docs/index';
import { authRouter } from '@modules/auth/auth.routes';
import { enginesRouter } from '@modules/engines/engines.routes';
import { manufacturersRouter } from '@modules/manufacturers/manufacturers.routes';
import { usersRouter } from '@modules/users/users.routes';
import { vehiclesRouter } from '@modules/vehicles/vehicles.routes';
import { errorHandler } from '@shared/http/middlewares/error-handler.middleware';
import { requestLogger } from '@shared/http/middlewares/request-logger.middleware';
import express from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';

const app = express();

// Middlewares
app.use(requestLogger); // First, so rejected bodies are logged too
app.use(helmet()); // Security headers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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

// Readiness: only OK when the database answers. /health stays as the liveness probe.
app.get('/ready', async (_req, res) => {
  try {
    await db.$client.query('SELECT 1');
    res.status(200).json({ status: 'OK' });
  } catch (error) {
    logger.error(`Readiness check failed: ${String(error)}`);
    res.status(503).json({ status: 'UNAVAILABLE' });
  }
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
