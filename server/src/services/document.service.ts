import type { DocStatus, Classification, DocCategory, Prisma } from '../types/domain';
import { prisma } from '../config/prisma';
import { getPaginationParams, paginate, NotFoundError, ForbiddenError, ConflictError } from '../utils';
import type { CreateDocumentInput, UpdateDocumentInput, DocumentQuery } from '../validators/schemas';

const DOCUMENT_SELECT = {
  id: true, docId: true, title: true, category: true, classification: true,
  status: true, version: true, summary: true, body: true, keywords: true,
  views: true, downloads: true, publishedAt: true, createdAt: true, updatedAt: true,
  author:   { select: { id: true, name: true, rank: true, serviceNumber: true } },
  reviewer: { select: { id: true, name: true, rank: true, serviceNumber: true } },
  _count:   { select: { attachments: true } },
} satisfies Prisma.DocumentSelect;

// ─── List / Search ────────────────────────────────────────────────────────────

export async function listDocuments(
  query: DocumentQuery,
  userClearance: string,
) {
  const { skip, take, page, limit } = getPaginationParams(query.page, query.limit);

  // Clearance filtering — user can only see docs at or below their level
  const clearanceOrder = ['UNCLASSIFIED', 'RESTRICTED', 'CONFIDENTIAL', 'SECRET'];
  const userLevel      = clearanceOrder.indexOf(userClearance);
  const allowedLevels  = clearanceOrder.slice(0, userLevel + 1) as Classification[];

  const where: Prisma.DocumentWhereInput = {
    classification: { in: allowedLevels },
    ...(query.category       ? { category:       query.category as DocCategory } : {}),
    ...(query.classification  ? { classification:  query.classification as Classification } : {}),
    ...(query.status          ? { status:          query.status as DocStatus } : {}),
    ...(query.search          ? {
      OR: [
        { title:    { contains: query.search, mode: 'insensitive' } },
        { summary:  { contains: query.search, mode: 'insensitive' } },
        { body:     { contains: query.search, mode: 'insensitive' } },
        { keywords: { has: query.search } },
        { docId:    { contains: query.search, mode: 'insensitive' } },
      ],
    } : {}),
  };

  const orderBy: Prisma.DocumentOrderByWithRelationInput = {
    [query.sortBy ?? 'createdAt']: query.sortOrder ?? 'desc',
  };

  const [docs, total] = await Promise.all([
    prisma.document.findMany({ where, orderBy, skip, take, select: DOCUMENT_SELECT }),
    prisma.document.count({ where }),
  ]);

  return paginate(docs, total, page, limit);
}

// ─── Get single document ──────────────────────────────────────────────────────

export async function getDocument(id: string, userClearance: string) {
  const doc = await prisma.document.findFirst({
    where: { OR: [{ id }, { docId: id }] },
    select: DOCUMENT_SELECT,
  });
  if (!doc) throw new NotFoundError('Document', id);

  const clearanceOrder = ['UNCLASSIFIED', 'RESTRICTED', 'CONFIDENTIAL', 'SECRET'];
  if (clearanceOrder.indexOf(userClearance) < clearanceOrder.indexOf(doc.classification)) {
    throw new ForbiddenError('Insufficient clearance to view this document');
  }

  // Increment view count (fire-and-forget)
  prisma.document.update({ where: { id: doc.id }, data: { views: { increment: 1 } } }).catch(() => {});

  return doc;
}

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createDocument(input: CreateDocumentInput, authorId: string) {
  const exists = await prisma.document.findUnique({ where: { docId: input.docId } });
  if (exists) throw new ConflictError(`Document ID ${input.docId} already exists`);

  return prisma.document.create({
    data: {
      docId:          input.docId,
      title:          input.title,
      category:       input.category,
      classification: input.classification,
      summary:        input.summary,
      body:           input.body,
      keywords:       input.keywords,
      version:        input.version,
      authorId,
      status:         'DRAFT',
    },
    select: DOCUMENT_SELECT,
  });
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateDocument(
  id: string,
  input: UpdateDocumentInput,
  userId: string,
  userRole: string,
) {
  const doc = await prisma.document.findFirst({ where: { OR: [{ id }, { docId: id }] } });
  if (!doc) throw new NotFoundError('Document', id);

  // Only author, KM, or admin can edit
  if (doc.authorId !== userId && !['ADMIN', 'KNOWLEDGE_MANAGER'].includes(userRole)) {
    throw new ForbiddenError('Not authorised to edit this document');
  }

  // Bump version on body/summary change
  let version = doc.version;
  if (input.body || input.summary) {
    const [major, minor] = version.split('.').map(Number);
    version = `${major}.${(minor ?? 0) + 1}`;
  }

  return prisma.document.update({
    where: { id: doc.id },
    data:  { ...input, version },
    select: DOCUMENT_SELECT,
  });
}

// ─── Publish / Approve ────────────────────────────────────────────────────────

export async function publishDocument(id: string, reviewerId: string) {
  const doc = await prisma.document.findFirst({ where: { OR: [{ id }, { docId: id }] } });
  if (!doc) throw new NotFoundError('Document', id);
  if (doc.status === 'PUBLISHED')
    throw new ConflictError('Document is already published');

  return prisma.document.update({
    where: { id: doc.id },
    data:  { status: 'PUBLISHED', reviewerId, publishedAt: new Date() },
    select: DOCUMENT_SELECT,
  });
}

// ─── Submit for review ────────────────────────────────────────────────────────

export async function submitForReview(id: string, userId: string) {
  const doc = await prisma.document.findFirst({ where: { OR: [{ id }, { docId: id }] } });
  if (!doc) throw new NotFoundError('Document', id);
  if (doc.authorId !== userId)
    throw new ForbiddenError('Only the author can submit for review');
  if (doc.status !== 'DRAFT')
    throw new ConflictError('Only draft documents can be submitted for review');

  return prisma.document.update({
    where: { id: doc.id },
    data:  { status: 'REVIEW' },
    select: DOCUMENT_SELECT,
  });
}

// ─── Archive ──────────────────────────────────────────────────────────────────

export async function archiveDocument(id: string) {
  const doc = await prisma.document.findFirst({ where: { OR: [{ id }, { docId: id }] } });
  if (!doc) throw new NotFoundError('Document', id);

  return prisma.document.update({
    where: { id: doc.id },
    data:  { status: 'ARCHIVED' },
    select: DOCUMENT_SELECT,
  });
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteDocument(id: string) {
  const doc = await prisma.document.findFirst({ where: { OR: [{ id }, { docId: id }] } });
  if (!doc) throw new NotFoundError('Document', id);
  await prisma.document.delete({ where: { id: doc.id } });
}

// ─── Increment download count ─────────────────────────────────────────────────

export async function trackDownload(id: string): Promise<void> {
  await prisma.document.updateMany({
    where: { OR: [{ id }, { docId: id }] },
    data:  { downloads: { increment: 1 } },
  });
}

// ─── Dashboard stats ──────────────────────────────────────────────────────────

export async function getDocumentStats() {
  const [total, byStatus, byCategory, topViewed] = await Promise.all([
    prisma.document.count(),
    prisma.document.groupBy({ by: ['status'], _count: { id: true } }),
    prisma.document.groupBy({ by: ['category'], _count: { id: true } }),
    prisma.document.findMany({
      where:   { status: 'PUBLISHED' },
      orderBy: { views: 'desc' },
      take:    5,
      select:  { id: true, docId: true, title: true, views: true, category: true },
    }),
  ]);

  return { total, byStatus, byCategory, topViewed };
}
