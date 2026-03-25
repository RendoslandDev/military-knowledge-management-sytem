import type { FieldReportStatus, Prisma } from '../types/domain';
import { prisma } from '../config/prisma';
import { getPaginationParams, paginate, NotFoundError, ForbiddenError } from '../utils';
import type { CreateFieldReportInput, UpdateFieldReportInput } from '../validators/schemas';

const REPORT_SELECT = {
  id: true, reportId: true, title: true, unit: true, operationDate: true,
  location: true, category: true, classification: true, priority: true,
  status: true, summary: true, lessonsLearned: true, recommendations: true,
  createdAt: true, updatedAt: true,
  author: { select: { id: true, name: true, rank: true, serviceNumber: true } },
} satisfies Prisma.FieldReportSelect;

// ─── List ─────────────────────────────────────────────────────────────────────

export async function listFieldReports(opts: {
  page: number; limit: number; search?: string;
  status?: string; authorId?: string;
}) {
  const { skip, take, page, limit } = getPaginationParams(opts.page, opts.limit);

  const where: Prisma.FieldReportWhereInput = {
    ...(opts.status   ? { status:   opts.status as FieldReportStatus } : {}),
    ...(opts.authorId ? { authorId: opts.authorId } : {}),
    ...(opts.search   ? {
      OR: [
        { title:    { contains: opts.search, mode: 'insensitive' } },
        { unit:     { contains: opts.search, mode: 'insensitive' } },
        { location: { contains: opts.search, mode: 'insensitive' } },
        { summary:  { contains: opts.search, mode: 'insensitive' } },
      ],
    } : {}),
  };

  const [reports, total] = await Promise.all([
    prisma.fieldReport.findMany({
      where, skip, take,
      orderBy: { createdAt: 'desc' },
      select: REPORT_SELECT,
    }),
    prisma.fieldReport.count({ where }),
  ]);

  return paginate(reports, total, page, limit);
}

// ─── Get single ───────────────────────────────────────────────────────────────

export async function getFieldReport(id: string) {
  const report = await prisma.fieldReport.findFirst({
    where: { OR: [{ id }, { reportId: id }] },
    select: REPORT_SELECT,
  });
  if (!report) throw new NotFoundError('Field report', id);
  return report;
}

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createFieldReport(input: CreateFieldReportInput, authorId: string) {
  const count    = await prisma.fieldReport.count();
  const reportId = `FR-${String(count + 1).padStart(3, '0')}`;

  return prisma.fieldReport.create({
    data: {
      reportId,
      title:           input.title,
      unit:            input.unit,
      operationDate:   new Date(input.operationDate),
      location:        input.location,
      category:        input.category,
      classification:  input.classification,
      priority:        input.priority,
      summary:         input.summary,
      lessonsLearned:  input.lessonsLearned ?? null,
      recommendations: input.recommendations ?? null,
      authorId,
      status:          'SUBMITTED',
    },
    select: REPORT_SELECT,
  });
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateFieldReport(
  id: string,
  input: UpdateFieldReportInput,
  userId: string,
  userRole: string,
) {
  const report = await prisma.fieldReport.findFirst({ where: { OR: [{ id }, { reportId: id }] } });
  if (!report) throw new NotFoundError('Field report', id);

  if (report.authorId !== userId && !['ADMIN', 'KNOWLEDGE_MANAGER'].includes(userRole)) {
    throw new ForbiddenError('Not authorised to edit this report');
  }

  return prisma.fieldReport.update({
    where: { id: report.id },
    data: {
      ...input,
      operationDate: input.operationDate ? new Date(input.operationDate) : undefined,
    },
    select: REPORT_SELECT,
  });
}

// ─── Publish / Approve ────────────────────────────────────────────────────────

export async function publishFieldReport(id: string) {
  const report = await prisma.fieldReport.findFirst({ where: { OR: [{ id }, { reportId: id }] } });
  if (!report) throw new NotFoundError('Field report', id);

  return prisma.fieldReport.update({
    where: { id: report.id },
    data:  { status: 'PUBLISHED' },
    select: REPORT_SELECT,
  });
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteFieldReport(id: string, userId: string, userRole: string) {
  const report = await prisma.fieldReport.findFirst({ where: { OR: [{ id }, { reportId: id }] } });
  if (!report) throw new NotFoundError('Field report', id);

  if (report.authorId !== userId && !['ADMIN'].includes(userRole)) {
    throw new ForbiddenError('Not authorised to delete this report');
  }

  await prisma.fieldReport.delete({ where: { id: report.id } });
}
