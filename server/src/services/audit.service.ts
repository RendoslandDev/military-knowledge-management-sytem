import { prisma } from '../config/prisma';
import type { AuditAction } from '../types/domain';

interface AuditParams {
  userId:     string;
  action:     AuditAction;
  entity:     string;
  entityId?:  string;
  documentId?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metadata?:  Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

export async function createAuditLog(params: AuditParams): Promise<void> {
  try {
    await prisma.auditLog.create({ data: params });
  } catch {
    console.error('[AuditLog] Failed to write log:', params.action, params.entity);
  }
}

export async function getAuditLogs(opts: {
  page: number; limit: number;
  userId?: string; action?: AuditAction; entity?: string;
}) {
  const { page, limit, userId, action, entity } = opts;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, any> = {};
  if (userId) where.userId = userId;
  if (action) where.action = action;
  if (entity) where.entity = entity;

  const [data, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: { user: { select: { name: true, serviceNumber: true, rank: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { data, total };
}
