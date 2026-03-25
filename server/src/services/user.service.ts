import type { UserRole, UserStatus, Prisma } from '../types/domain';
import { prisma } from '../config/prisma';
import {
  hashPassword, comparePassword, sanitizeUser,
  getPaginationParams, paginate,
  NotFoundError, ForbiddenError, ConflictError, UnauthorizedError,
} from '../utils';
import type { UpdateUserInput, UserQuery } from '../validators/schemas';

const USER_SELECT = {
  id: true, serviceNumber: true, name: true, rank: true, unit: true,
  email: true, role: true, status: true, clearanceLevel: true,
  avatarUrl: true, lastActiveAt: true, createdAt: true, updatedAt: true,
  _count: {
    select: {
      enrollments: true,
      authoredDocuments: true,
      fieldReports: true,
    },
  },
} satisfies Prisma.UserSelect;

// ─── List ─────────────────────────────────────────────────────────────────────

export async function listUsers(query: UserQuery) {
  const { skip, take, page, limit } = getPaginationParams(query.page, query.limit);

  const where: Prisma.UserWhereInput = {
    ...(query.role   ? { role:   query.role   as UserRole   } : {}),
    ...(query.status ? { status: query.status as UserStatus } : {}),
    ...(query.search ? {
      OR: [
        { name:          { contains: query.search, mode: 'insensitive' } },
        { serviceNumber: { contains: query.search, mode: 'insensitive' } },
        { unit:          { contains: query.search, mode: 'insensitive' } },
        { email:         { contains: query.search, mode: 'insensitive' } },
        { rank:          { contains: query.search, mode: 'insensitive' } },
      ],
    } : {}),
  };

  const orderBy: Prisma.UserOrderByWithRelationInput = {
    [query.sortBy ?? 'name']: query.sortOrder ?? 'asc',
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, orderBy, skip, take, select: USER_SELECT }),
    prisma.user.count({ where }),
  ]);

  return paginate(users, total, page, limit);
}

// ─── Get single user ──────────────────────────────────────────────────────────

export async function getUser(id: string) {
  const user = await prisma.user.findFirst({
    where: { OR: [{ id }, { serviceNumber: id }] },
    select: {
      ...USER_SELECT,
      enrollments: {
        include: {
          course: { select: { courseId: true, title: true, category: true } },
        },
      },
    },
  });
  if (!user) throw new NotFoundError('User', id);
  return user;
}

// ─── Update user ──────────────────────────────────────────────────────────────

export async function updateUser(
  id: string,
  input: UpdateUserInput,
  requesterId: string,
  requesterRole: string,
) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new NotFoundError('User', id);

  // Non-admins can only edit themselves and cannot change role/status
  if (requesterId !== id && !['ADMIN'].includes(requesterRole)) {
    throw new ForbiddenError('Not authorised to edit this user');
  }
  if (requesterId === id && (input.role || input.status)) {
    throw new ForbiddenError('Cannot change your own role or status');
  }

  // Check email uniqueness
  if (input.email && input.email !== user.email) {
    const conflict = await prisma.user.findUnique({ where: { email: input.email } });
    if (conflict) throw new ConflictError('Email already in use');
  }

  const updated = await prisma.user.update({
    where: { id },
    data:  input,
    select: USER_SELECT,
  });
  return updated;
}

// ─── Change password ──────────────────────────────────────────────────────────

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError('User', userId);

  const valid = await comparePassword(currentPassword, user.passwordHash);
  if (!valid) throw new UnauthorizedError('Current password is incorrect');

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });

  // Invalidate all refresh tokens
  await prisma.refreshToken.deleteMany({ where: { userId } });
}

// ─── Delete user (admin only) ─────────────────────────────────────────────────

export async function deleteUser(id: string, requesterId: string) {
  if (id === requesterId) throw new ForbiddenError('Cannot delete your own account');
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new NotFoundError('User', id);
  await prisma.user.delete({ where: { id } });
}

// ─── User stats ───────────────────────────────────────────────────────────────

export async function getUserStats() {
  const [total, byRole, byStatus] = await Promise.all([
    prisma.user.count(),
    prisma.user.groupBy({ by: ['role'],   _count: { id: true } }),
    prisma.user.groupBy({ by: ['status'], _count: { id: true } }),
  ]);
  return { total, byRole, byStatus };
}
