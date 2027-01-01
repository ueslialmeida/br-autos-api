import logger from '@config/logger';
import { AppError } from '@shared/errors/AppError';
import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

const FOREIGN_KEY_VIOLATION = '23503';

// Drizzle wraps the PostgreSQL error, which is the one that has the code, in `cause`.
const isForeignKeyViolation = (error: unknown): boolean =>
  error instanceof Error &&
  (error as { cause?: { code?: string } }).cause?.code === FOREIGN_KEY_VIOLATION;

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Business logic errors
  if (error instanceof AppError) {
    logger.warn(`${error.name}: ${error.message}`);
    res.status(error.statusCode).json({
      status: 'error',
      message: error.message,
    });
    return;
  }

  // Zod validation errors
  if (error instanceof ZodError) {
    logger.warn(`ZodError: ${error.message}`);
    res.status(400).json({
      status: 'fail',
      message: 'Dados de entrada inválidos',
      details: error.issues,
    });
    return;
  }

  // Broken references: the record is still in use (delete) or points to one that does not exist
  if (isForeignKeyViolation(error)) {
    const isDelete = req.method === 'DELETE';
    logger.warn(`Foreign key violation on ${req.method} ${req.originalUrl}`);
    res.status(isDelete ? 409 : 400).json({
      status: 'error',
      message: isDelete
        ? 'O registro está em uso por outros cadastros e não pode ser removido.'
        : 'O fabricante ou motor informado não existe.',
    });
    return;
  }

  // Unexpected errors
  const message = error instanceof Error ? error.message : String(error);
  logger.error(`Unexpected error: ${message}`, {
    stack: error instanceof Error ? error.stack : undefined,
  });
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
}
