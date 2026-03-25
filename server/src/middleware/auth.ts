import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types';
import type { UserRole, ClearanceLevel } from '../types/domain';
import { verifyAccessToken, UnauthorizedError, ForbiddenError } from '../utils';

export function authenticate(req: AuthRequest, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer '))
      throw new UnauthorizedError('Missing or malformed Authorization header');
    req.user = verifyAccessToken(authHeader.slice(7));
    next();
  } catch (err) {
    next(err instanceof UnauthorizedError ? err : new UnauthorizedError('Invalid or expired token'));
  }
}

export function authorize(...roles: UserRole[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(new UnauthorizedError());
    if (roles.length && !roles.includes(req.user.role))
      return next(new ForbiddenError(`Requires one of: ${roles.join(', ')}`));
    next();
  };
}

const CLEARANCE_RANK: Record<ClearanceLevel, number> = {
  UNCLASSIFIED: 0, RESTRICTED: 1, CONFIDENTIAL: 2, SECRET: 3,
};

export function requireClearance(minLevel: ClearanceLevel) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(new UnauthorizedError());
    if (CLEARANCE_RANK[req.user.clearanceLevel] < CLEARANCE_RANK[minLevel])
      return next(new ForbiddenError(`Requires ${minLevel} clearance or higher`));
    next();
  };
}

export function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    try { req.user = verifyAccessToken(authHeader.slice(7)); } catch { /* ignore */ }
  }
  next();
}
