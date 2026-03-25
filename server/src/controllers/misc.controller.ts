import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types';
import { ok } from '../types';
import { qs, qsNum } from '../utils';
import * as AssessmentService  from '../services/assessment.service';
import * as FieldReportService from '../services/fieldReport.service';
import * as NotifService       from '../services/notification.service';
import * as DashboardService   from '../services/dashboard.service';
import { createAuditLog }      from '../services/audit.service';

// ─── Assessments ──────────────────────────────────────────────────────────────

export async function createAssessment(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.status(201).json(ok(await AssessmentService.createAssessment(req.body as never), 'Assessment created'));
  } catch (e: unknown) { next(e); }
}

export async function getAssessment(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await AssessmentService.getAssessment(req.params.id, req.user!.role)));
  } catch (e: unknown) { next(e); }
}

export async function submitAssessment(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const submission = await AssessmentService.submitAssessment(req.params.id, req.user!.sub, req.body as never);
    await createAuditLog({ userId: req.user!.sub, action: 'SUBMIT', entity: 'Assessment', entityId: req.params.id, metadata: { score: submission.score, passed: submission.passed } });
    res.status(201).json(ok(submission, 'Assessment submitted'));
  } catch (e: unknown) { next(e); }
}

export async function gradeSubmission(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as { score: number; feedback?: string };
    const grade = await AssessmentService.gradeSubmission(req.params.submissionId, req.user!.sub, body.score, body.feedback);
    res.json(ok(grade, 'Graded'));
  } catch (e: unknown) { next(e); }
}

export async function getSubmissions(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await AssessmentService.getSubmissions(req.params.id)));
  } catch (e: unknown) { next(e); }
}

// ─── Field Reports ────────────────────────────────────────────────────────────

export async function listFieldReports(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query;
    const result = await FieldReportService.listFieldReports({
      page:     qsNum(q.page, 1),
      limit:    qsNum(q.limit, 20),
      search:   qs(q.search),
      status:   qs(q.status),
      authorId: req.user!.role === 'FIELD_PERSONNEL' ? req.user!.sub : qs(q.authorId),
    });
    res.json(ok(result));
  } catch (e: unknown) { next(e); }
}

export async function getFieldReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await FieldReportService.getFieldReport(req.params.id)));
  } catch (e: unknown) { next(e); }
}

export async function createFieldReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const report = await FieldReportService.createFieldReport(req.body as never, req.user!.sub);
    await createAuditLog({ userId: req.user!.sub, action: 'CREATE', entity: 'FieldReport', entityId: report.id, metadata: { reportId: report.reportId, title: report.title } });
    res.status(201).json(ok(report, 'Field report submitted'));
  } catch (e: unknown) { next(e); }
}

export async function updateFieldReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await FieldReportService.updateFieldReport(req.params.id, req.body as never, req.user!.sub, req.user!.role), 'Report updated'));
  } catch (e: unknown) { next(e); }
}

export async function publishFieldReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const report = await FieldReportService.publishFieldReport(req.params.id);
    await createAuditLog({ userId: req.user!.sub, action: 'PUBLISH', entity: 'FieldReport', entityId: req.params.id });
    res.json(ok(report, 'Field report published'));
  } catch (e: unknown) { next(e); }
}

export async function deleteFieldReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await FieldReportService.deleteFieldReport(req.params.id, req.user!.sub, req.user!.role);
    res.json(ok(null, 'Field report deleted'));
  } catch (e: unknown) { next(e); }
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function getNotifications(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await NotifService.getUserNotifications(req.user!.sub, qs(req.query.unread) === 'true')));
  } catch (e: unknown) { next(e); }
}

export async function markNotifRead(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await NotifService.markRead(req.params.id, req.user!.sub)));
  } catch (e: unknown) { next(e); }
}

export async function markAllNotifRead(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await NotifService.markAllRead(req.user!.sub);
    res.json(ok(null, 'All notifications marked read'));
  } catch (e: unknown) { next(e); }
}

export async function deleteNotification(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await NotifService.deleteNotification(req.params.id, req.user!.sub);
    res.json(ok(null, 'Notification deleted'));
  } catch (e: unknown) { next(e); }
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export async function getDashboard(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await DashboardService.getDashboardStats()));
  } catch (e: unknown) { next(e); }
}
