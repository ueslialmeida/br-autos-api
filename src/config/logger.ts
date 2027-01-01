import dotenv from 'dotenv';
import winston from 'winston';

// Loaded here because LOG_LEVEL and NODE_ENV are read as soon as this module is imported.
dotenv.config({ quiet: true });

// Containers collect stdout/stderr, so the app never writes log files: rotation and
// retention belong to the platform (docker logs, log drivers, collectors).
const isDevelopment = (process.env.NODE_ENV || 'development') === 'development';

const format = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  ...(isDevelopment
    ? [winston.format.colorize(), winston.format.simple()]
    : [winston.format.json()]), // one JSON object per line
);

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format,
  defaultMeta: { service: 'br-autos-api' },
  transports: [new winston.transports.Console({ stderrLevels: ['error'] })],
});

export default logger;
