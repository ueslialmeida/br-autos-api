import { JwtPayloadData } from '@modules/auth/services/index';
import { UnauthorizedError } from '@shared/errors/AppError';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayloadData;
    }
  }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Token não fornecido');
  }

  const token = authHeader.slice(7).trim();
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret || !token) {
    throw new UnauthorizedError('Token inválido');
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);

    if (
      typeof decoded !== 'object' ||
      decoded === null ||
      !decoded.sub ||
      typeof decoded.email !== 'string'
    ) {
      throw new UnauthorizedError('Payload do token inválido');
    }

    req.user = {
      sub: String(decoded.sub),
      email: decoded.email,
    };

    next();
  } catch {
    throw new UnauthorizedError('Token inválido ou expirado');
  }
}
