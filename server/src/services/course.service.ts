import type { CourseStatus, Prisma } from '../types/domain';
import { prisma } from '../config/prisma';
import {
  getPaginationParams, paginate,
  NotFoundError, ForbiddenError, ConflictError,
} from '../utils';
import type { CreateCourseInput, UpdateCourseInput } from '../validators/schemas';

const COURSE_SELECT = {
  id: true, courseId: true, title: true, description: true, category: true,
  status: true, duration: true, nextSession: true, createdAt: true, updatedAt: true,
  instructor: { select: { id: true, name: true, rank: true, serviceNumber: true } },
  modules:    { orderBy: { order: 'asc' } as const },
  _count:     { select: { enrollments: true } },
} satisfies Prisma.CourseSelect;

// ─── List ─────────────────────────────────────────────────────────────────────

export async function listCourses(opts: {
  page: number; limit: number; search?: string;
  category?: string; status?: string;
}) {
  const { skip, take, page, limit } = getPaginationParams(opts.page, opts.limit);

  const where: Prisma.CourseWhereInput = {
    ...(opts.category ? { category: opts.category as never } : {}),
    ...(opts.status   ? { status:   opts.status as CourseStatus } : {}),
    ...(opts.search   ? {
      OR: [
        { title:       { contains: opts.search, mode: 'insensitive' } },
        { description: { contains: opts.search, mode: 'insensitive' } },
        { courseId:    { contains: opts.search, mode: 'insensitive' } },
      ],
    } : {}),
  };

  const [courses, total] = await Promise.all([
    prisma.course.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take, select: COURSE_SELECT }),
    prisma.course.count({ where }),
  ]);

  return paginate(courses, total, page, limit);
}

// ─── Get single ───────────────────────────────────────────────────────────────

export async function getCourse(id: string) {
  const course = await prisma.course.findFirst({
    where: { OR: [{ id }, { courseId: id }] },
    select: COURSE_SELECT,
  });
  if (!course) throw new NotFoundError('Course', id);
  return course;
}

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createCourse(input: CreateCourseInput, instructorId: string) {
  const exists = await prisma.course.findUnique({ where: { courseId: input.courseId } });
  if (exists) throw new ConflictError(`Course ID ${input.courseId} already exists`);

  const { modules, nextSession, ...rest } = input;

  return prisma.course.create({
    data: {
      ...rest,
      instructorId,
      nextSession: nextSession ? new Date(nextSession) : null,
      status:      'DRAFT',
      modules: modules?.length ? {
        createMany: {
          data: modules.map(m => ({
            title:    m.title,
            duration: m.duration,
            order:    m.order,
            content:  m.content ?? null,
          })),
        },
      } : undefined,
    },
    select: COURSE_SELECT,
  });
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateCourse(
  id: string,
  input: UpdateCourseInput,
  userId: string,
  userRole: string,
) {
  const course = await prisma.course.findFirst({ where: { OR: [{ id }, { courseId: id }] } });
  if (!course) throw new NotFoundError('Course', id);

  if (course.instructorId !== userId && !['ADMIN', 'KNOWLEDGE_MANAGER'].includes(userRole)) {
    throw new ForbiddenError('Not authorised to edit this course');
  }

  const { modules, nextSession, ...rest } = input;

  return prisma.course.update({
    where: { id: course.id },
    data: {
      ...rest,
      nextSession: nextSession ? new Date(nextSession) : undefined,
    },
    select: COURSE_SELECT,
  });
}

// ─── Publish / activate ───────────────────────────────────────────────────────

export async function publishCourse(id: string) {
  const course = await prisma.course.findFirst({ where: { OR: [{ id }, { courseId: id }] } });
  if (!course) throw new NotFoundError('Course', id);

  return prisma.course.update({
    where: { id: course.id },
    data:  { status: 'ACTIVE' },
    select: COURSE_SELECT,
  });
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteCourse(id: string) {
  const course = await prisma.course.findFirst({ where: { OR: [{ id }, { courseId: id }] } });
  if (!course) throw new NotFoundError('Course', id);
  if (course._count.enrollments > 0)
    throw new ConflictError('Cannot delete a course with active enrollments');
  await prisma.course.delete({ where: { id: course.id } });
}

// ─── Enroll ───────────────────────────────────────────────────────────────────

export async function enroll(courseId: string, userId: string) {
  const course = await prisma.course.findFirst({ where: { OR: [{ id: courseId }, { courseId }] } });
  if (!course) throw new NotFoundError('Course', courseId);
  if (course.status !== 'ACTIVE') throw new ConflictError('Course is not active');

  const existing = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } },
  });
  if (existing) throw new ConflictError('Already enrolled in this course');

  return prisma.enrollment.create({
    data: { userId, courseId: course.id, status: 'ENROLLED', progress: 0 },
    include: { course: { select: { title: true, courseId: true } } },
  });
}

// ─── Unenroll ─────────────────────────────────────────────────────────────────

export async function unenroll(courseId: string, userId: string) {
  const course = await prisma.course.findFirst({ where: { OR: [{ id: courseId }, { courseId }] } });
  if (!course) throw new NotFoundError('Course', courseId);

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } },
  });
  if (!enrollment) throw new NotFoundError('Enrollment');
  if (enrollment.status === 'COMPLETED') throw new ConflictError('Cannot unenroll from a completed course');

  await prisma.enrollment.delete({
    where: { userId_courseId: { userId, courseId: course.id } },
  });
}

// ─── Update progress ──────────────────────────────────────────────────────────

export async function updateProgress(courseId: string, userId: string, progress: number) {
  const course = await prisma.course.findFirst({ where: { OR: [{ id: courseId }, { courseId }] } });
  if (!course) throw new NotFoundError('Course', courseId);

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } },
  });
  if (!enrollment) throw new NotFoundError('Enrollment');

  const isComplete = progress >= 100;

  return prisma.enrollment.update({
    where: { userId_courseId: { userId, courseId: course.id } },
    data: {
      progress,
      status:      isComplete ? 'COMPLETED' : 'IN_PROGRESS',
      completedAt: isComplete ? new Date() : null,
    },
  });
}

// ─── List user's enrollments ──────────────────────────────────────────────────

export async function getUserEnrollments(userId: string) {
  return prisma.enrollment.findMany({
    where: { userId },
    include: {
      course: {
        select: {
          courseId: true, title: true, category: true, duration: true,
          instructor: { select: { name: true, rank: true } },
        },
      },
    },
    orderBy: { enrolledAt: 'desc' },
  });
}

// ─── Course stats ─────────────────────────────────────────────────────────────

export async function getCourseStats() {
  const [total, byStatus, byCategory, topEnrolled] = await Promise.all([
    prisma.course.count(),
    prisma.course.groupBy({ by: ['status'],   _count: { id: true } }),
    prisma.course.groupBy({ by: ['category'], _count: { id: true } }),
    prisma.course.findMany({
      where:   { status: 'ACTIVE' },
      orderBy: { enrollments: { _count: 'desc' } },
      take:    5,
      select:  { courseId: true, title: true, _count: { select: { enrollments: true } } },
    }),
  ]);

  const totalEnrolled  = await prisma.enrollment.count();
  const totalCompleted = await prisma.enrollment.count({ where: { status: 'COMPLETED' } });

  return { total, byStatus, byCategory, topEnrolled, totalEnrolled, totalCompleted };
}
