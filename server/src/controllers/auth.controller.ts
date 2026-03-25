import type { Request, Response, NextFunction } from 'express';
import type { AuthRequest } from '../types';
import { ok } from '../types';
import * as AuthService from '../services/auth.service';
import { createAuditLog } from '../services/audit.service';

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await AuthService.register(req.body as never);
    res.status(201).json(ok(user, 'Account created — awaiting activation'));
  } catch (e: unknown) { next(e); }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await AuthService.login(req.body as never);
    await createAuditLog({ userId: result.user.id, action: 'LOGIN', entity: 'User', entityId: result.user.id, ipAddress: req.ip, userAgent: req.headers['user-agent'] });
    res.json(ok(result, 'Login successful'));
  } catch (e: unknown) { next(e); }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await AuthService.refresh((req.body as { refreshToken: string }).refreshToken);
    res.json(ok(result));
  } catch (e: unknown) { next(e); }
}

export async function logout(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await AuthService.logout((req.body as { refreshToken?: string }).refreshToken ?? '');
    if (req.user) await createAuditLog({ userId: req.user.sub, action: 'LOGOUT', entity: 'User', entityId: req.user.sub, ipAddress: req.ip });
    res.json(ok(null, 'Logged out'));
  } catch (e: unknown) { next(e); }
}

export async function me(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await AuthService.getProfile(req.user!.sub);
    res.json(ok(user));
  } catch (e: unknown) { next(e); }
}
