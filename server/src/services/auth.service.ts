import { prisma } from '../config/prisma';
import {
  hashPassword,
  comparePassword,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  sanitizeUser,
  UnauthorizedError,
  ConflictError,
  NotFoundError,
} from '../utils';
import type { LoginInput, RegisterInput } from '../validators/schemas';

// ─── Register ─────────────────────────────────────────────────────────────────

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { serviceNumber: input.serviceNumber },
        { email: input.email },
      ],
    },
  });
  if (existing) {
    if (existing.serviceNumber === input.serviceNumber)
      throw new ConflictError('Service number already in use');
    throw new ConflictError('Email already in use');
  }

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      serviceNumber: input.serviceNumber,
      name:          input.name,
      rank:          input.rank,
      unit:          input.unit,
      email:         input.email,
      passwordHash,
      role:          input.role ?? 'TRAINEE',
      status:        'PENDING',
    },
  });

  return sanitizeUser(user);
}

// ─── Login ────────────────────────────────────────────────────────────────────

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { serviceNumber: input.serviceNumber },
  });

  if (!user) throw new UnauthorizedError('Invalid credentials');
  if (user.status === 'INACTIVE' || user.status === 'SUSPENDED')
    throw new UnauthorizedError(`Account is ${user.status.toLowerCase()}`);

  const valid = await comparePassword(input.password, user.passwordHash);
  if (!valid) throw new UnauthorizedError('Invalid credentials');

  // Update last active
  await prisma.user.update({
    where: { id: user.id },
    data:  { lastActiveAt: new Date() },
  });

  const payload = {
    sub:            user.id,
    serviceNumber:  user.serviceNumber,
    role:           user.role,
    clearanceLevel: user.clearanceLevel,
  };

  const accessToken  = signAccessToken(payload);
  const refreshToken = signRefreshToken({ sub: user.id });

  // Persist refresh token (7-day expiry)
  await prisma.refreshToken.create({
    data: {
      token:     refreshToken,
      userId:    user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return { accessToken, refreshToken, user: sanitizeUser(user) };
}

// ─── Refresh ──────────────────────────────────────────────────────────────────

export async function refresh(token: string) {
  const payload = verifyRefreshToken(token);

  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored || stored.expiresAt < new Date()) {
    // Clean up expired token if it existed
    if (stored) await prisma.refreshToken.delete({ where: { token } });
    throw new UnauthorizedError('Refresh token invalid or expired');
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || user.status !== 'ACTIVE')
    throw new UnauthorizedError('User not found or inactive');

  const newAccessToken = signAccessToken({
    sub:            user.id,
    serviceNumber:  user.serviceNumber,
    role:           user.role,
    clearanceLevel: user.clearanceLevel,
  });

  return { accessToken: newAccessToken };
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function logout(token: string): Promise<void> {
  await prisma.refreshToken.deleteMany({ where: { token } });
}

// ─── Get current user profile ─────────────────────────────────────────────────

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      enrollments: {
        include: { course: { select: { title: true, courseId: true } } },
      },
      _count: {
        select: {
          authoredDocuments: true,
          fieldReports: true,
        },
      },
    },
  });
  if (!user) throw new NotFoundError('User', userId);
  return sanitizeUser(user);
}
