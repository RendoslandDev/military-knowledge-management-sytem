import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils';
import { env } from '../config/env';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
      statusCode: err.statusCode,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  // Prisma unique constraint violation
  if ((err as { code?: string }).code === 'P2002') {
    const meta = (err as { meta?: { target?: string[] } }).meta;
    res.status(409).json({
      success: false,
      error: `${meta?.target?.join(', ') ?? 'Field'} already exists`,
      statusCode: 409,
    });
    return;
  }

  // Prisma record not found
  if ((err as { code?: string }).code === 'P2025') {
    res.status(404).json({
      success: false,
      error: 'Record not found',
      statusCode: 404,
    });
    return;
  }

  // Unknown errors
  if (env.isDev) {
    console.error('[ERROR]', err);
  }

  res.status(500).json({
    success: false,
    error: env.isDev ? err.message : 'Internal server error',
    statusCode: 500,
    ...(env.isDev ? { stack: err.stack } : {}),
  });
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    statusCode: 404,
  });
}
