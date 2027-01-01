import logger from '@config/logger';
import type { NextFunction, Request, Response } from 'express';

const PROBE_PATHS = ['/health', '/ready'];

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const startedAt = process.hrtime.bigint();
  const { method, originalUrl, ip } = req;

  res.on('close', () => {
    // Successful probes run every few seconds and would drown the real traffic.
    if (PROBE_PATHS.includes(originalUrl) && res.statusCode < 400) return;

    logger.info('HTTP request', {
      method,
      url: originalUrl,
      status: res.statusCode,
      durationMs: Number(process.hrtime.bigint() - startedAt) / 1e6,
      ip,
      userAgent: req.get('user-agent'),
    });
  });

  next();
}
