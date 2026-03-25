import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types';
import { ok } from '../types';
import { qs, qsNum } from '../utils';
import * as CourseService from '../services/course.service';
import { createAuditLog } from '../services/audit.service';

export async function list(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query;
    const result = await CourseService.listCourses({
      page: qsNum(q.page, 1), limit: qsNum(q.limit, 20),
      search: qs(q.search), category: qs(q.category), status: qs(q.status),
    });
    res.json(ok(result));
  } catch (e: unknown) { next(e); }
}

export async function getOne(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await CourseService.getCourse(req.params.id)));
  } catch (e: unknown) { next(e); }
}

export async function create(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const course = await CourseService.createCourse(req.body as never, req.user!.sub);
    await createAuditLog({ userId: req.user!.sub, action: 'CREATE', entity: 'Course', entityId: course.id, metadata: { courseId: course.courseId, title: course.title } });
    res.status(201).json(ok(course, 'Course created'));
  } catch (e: unknown) { next(e); }
}

export async function update(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const course = await CourseService.updateCourse(req.params.id, req.body as never, req.user!.sub, req.user!.role);
    await createAuditLog({ userId: req.user!.sub, action: 'UPDATE', entity: 'Course', entityId: req.params.id });
    res.json(ok(course, 'Course updated'));
  } catch (e: unknown) { next(e); }
}

export async function publish(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const course = await CourseService.publishCourse(req.params.id);
    await createAuditLog({ userId: req.user!.sub, action: 'APPROVE', entity: 'Course', entityId: req.params.id });
    res.json(ok(course, 'Course activated'));
  } catch (e: unknown) { next(e); }
}

export async function remove(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await CourseService.deleteCourse(req.params.id);
    await createAuditLog({ userId: req.user!.sub, action: 'DELETE', entity: 'Course', entityId: req.params.id });
    res.json(ok(null, 'Course deleted'));
  } catch (e: unknown) { next(e); }
}

export async function enroll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as { userId?: string };
    const targetUserId = body.userId ?? req.user!.sub;
    const enrollment = await CourseService.enroll(req.params.id, targetUserId);
    await createAuditLog({ userId: req.user!.sub, action: 'ENROLL', entity: 'Enrollment', entityId: enrollment.id, metadata: { courseId: req.params.id, enrolledUserId: targetUserId } });
    res.status(201).json(ok(enrollment, 'Enrolled successfully'));
  } catch (e: unknown) { next(e); }
}

export async function unenroll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await CourseService.unenroll(req.params.id, req.user!.sub);
    res.json(ok(null, 'Unenrolled'));
  } catch (e: unknown) { next(e); }
}

export async function updateProgress(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const enrollment = await CourseService.updateProgress(req.params.id, req.user!.sub, (req.body as { progress: number }).progress);
    res.json(ok(enrollment, 'Progress updated'));
  } catch (e: unknown) { next(e); }
}

export async function myEnrollments(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await CourseService.getUserEnrollments(req.user!.sub)));
  } catch (e: unknown) { next(e); }
}

export async function stats(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await CourseService.getCourseStats()));
  } catch (e: unknown) { next(e); }
}
