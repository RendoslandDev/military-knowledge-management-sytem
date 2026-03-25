import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import type { JwtPayload, PaginatedResult } from '../types';

// ─── Password ─────────────────────────────────────────────────────────────────

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, env.bcryptRounds);
}

export async function comparePassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// ─── JWT ──────────────────────────────────────────────────────────────────────

export function signAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn } as jwt.SignOptions);
}

export function signRefreshToken(payload: Pick<JwtPayload, 'sub'>): string {
  return jwt.sign(payload, env.jwtRefreshSecret, { expiresIn: env.jwtRefreshExpiresIn } as jwt.SignOptions);
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwtSecret) as JwtPayload;
}

export function verifyRefreshToken(token: string): Pick<JwtPayload, 'sub'> {
  return jwt.verify(token, env.jwtRefreshSecret) as Pick<JwtPayload, 'sub'>;
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export function getPaginationParams(page: number, limit: number) {
  const safePage  = Math.max(1, page || 1);
  const safeLimit = Math.min(Math.max(1, limit || 20), 100);
  return { skip: (safePage - 1) * safeLimit, take: safeLimit, page: safePage, limit: safeLimit };
}

export function paginate<T>(data: T[], total: number, page: number, limit: number): PaginatedResult<T> {
  const totalPages = Math.ceil(total / limit);
  return { data, total, page, limit, totalPages, hasNext: page < totalPages, hasPrev: page > 1 };
}

// ─── Query string helpers ─────────────────────────────────────────────────────

/** Safely extract a single string from Express query (handles string | string[] | ParsedQs) */
export function qs(val: unknown): string | undefined {
  if (typeof val === 'string') return val || undefined;
  if (Array.isArray(val))     return typeof val[0] === 'string' ? val[0] : undefined;
  return undefined;
}

export function qsNum(val: unknown, fallback: number): number {
  const s = qs(val);
  const n = s ? parseInt(s, 10) : NaN;
  return isNaN(n) ? fallback : n;
}

// ─── Errors ───────────────────────────────────────────────────────────────────

export class AppError extends Error {
  constructor(
    public override readonly message: string,
    public readonly statusCode: number = 500,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError     extends AppError { constructor(e: string, id?: string) { super(`${e}${id ? ` (${id})` : ''} not found`, 404); } }
export class UnauthorizedError extends AppError { constructor(m = 'Unauthorized')   { super(m, 401); } }
export class ForbiddenError    extends AppError { constructor(m = 'Forbidden')      { super(m, 403); } }
export class ConflictError     extends AppError { constructor(m: string)            { super(m, 409); } }
export class ValidationError   extends AppError { constructor(m: string, d?: unknown){ super(m, 400, d); } }

// ─── Sanitize user (strip passwordHash) ──────────────────────────────────────

export function sanitizeUser<T extends { passwordHash: string }>(user: T): Omit<T, 'passwordHash'> {
  const { passwordHash: _, ...safe } = user;
  return safe;
}

// ─── Generate sequential IDs ──────────────────────────────────────────────────

export function generateId(prefix: string, count: number): string {
  return `${prefix}-${String(count + 1).padStart(3, '0')}`;
}
