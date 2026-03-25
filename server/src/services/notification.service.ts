import type { NotificationType } from '../types/domain';
import { prisma } from '../config/prisma';
import { NotFoundError } from '../utils';

// ─── Get notifications for a user ─────────────────────────────────────────────

export async function getUserNotifications(userId: string, unreadOnly = false) {
  return prisma.notification.findMany({
    where: { userId, ...(unreadOnly ? { read: false } : {}) },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
) {
  return prisma.notification.create({
    data: { userId, type, title, message },
  });
}

// ─── Mark read ────────────────────────────────────────────────────────────────

export async function markRead(id: string, userId: string) {
  const notif = await prisma.notification.findUnique({ where: { id } });
  if (!notif) throw new NotFoundError('Notification', id);
  if (notif.userId !== userId) throw new NotFoundError('Notification', id); // don't reveal existence

  return prisma.notification.update({ where: { id }, data: { read: true } });
}

export async function markAllRead(userId: string) {
  await prisma.notification.updateMany({
    where: { userId, read: false },
    data:  { read: true },
  });
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteNotification(id: string, userId: string) {
  const notif = await prisma.notification.findUnique({ where: { id } });
  if (!notif || notif.userId !== userId) throw new NotFoundError('Notification', id);
  await prisma.notification.delete({ where: { id } });
}

// ─── Broadcast to role (admin utility) ───────────────────────────────────────

export async function broadcastToRole(
  role: string,
  type: NotificationType,
  title: string,
  message: string,
) {
  const users = await prisma.user.findMany({
    where: { role: role as never, status: 'ACTIVE' },
    select: { id: true },
  });

  await prisma.notification.createMany({
    data: users.map((u: { id: string }) => ({ userId: u.id, type, title, message })),
  });

  return users.length;
}
