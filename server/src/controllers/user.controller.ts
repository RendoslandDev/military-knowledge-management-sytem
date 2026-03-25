import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types';
import { ok } from '../types';
import { qs, qsNum } from '../utils';
import * as UserService from '../services/user.service';
import { createAuditLog, getAuditLogs } from '../services/audit.service';

export async function list(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query;
    const result = await UserService.listUsers({
      page:      qsNum(q.page, 1),
      limit:     qsNum(q.limit, 20),
      search:    qs(q.search),
      role:      qs(q.role),
      status:    qs(q.status),
      sortBy:    (qs(q.sortBy)    ?? 'name') as never,
      sortOrder: (qs(q.sortOrder) ?? 'asc')  as 'asc' | 'desc',
    });
    res.json(ok(result));
  } catch (e: unknown) { next(e); }
}

export async function getOne(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await UserService.getUser(req.params.id)));
  } catch (e: unknown) { next(e); }
}

export async function update(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await UserService.updateUser(req.params.id, req.body as never, req.user!.sub, req.user!.role);
    await createAuditLog({ userId: req.user!.sub, action: 'UPDATE', entity: 'User', entityId: req.params.id });
    res.json(ok(user, 'User updated'));
  } catch (e: unknown) { next(e); }
}

export async function changePassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as { currentPassword: string; newPassword: string };
    await UserService.changePassword(req.user!.sub, body.currentPassword, body.newPassword);
    await createAuditLog({ userId: req.user!.sub, action: 'UPDATE', entity: 'User', entityId: req.user!.sub, metadata: { action: 'change_password' } });
    res.json(ok(null, 'Password changed — please log in again'));
  } catch (e: unknown) { next(e); }
}

export async function remove(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await UserService.deleteUser(req.params.id, req.user!.sub);
    await createAuditLog({ userId: req.user!.sub, action: 'DELETE', entity: 'User', entityId: req.params.id });
    res.json(ok(null, 'User deleted'));
  } catch (e: unknown) { next(e); }
}

export async function stats(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await UserService.getUserStats()));
  } catch (e: unknown) { next(e); }
}

export async function auditLog(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await getAuditLogs({ page: qsNum(req.query.page, 1), limit: qsNum(req.query.limit, 50) });
    res.json(ok(result));
  } catch (e: unknown) { next(e); }
}
