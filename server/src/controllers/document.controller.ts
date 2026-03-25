import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types';
import { ok } from '../types';
import { qs } from '../utils';
import * as DocService from '../services/document.service';
import { createAuditLog } from '../services/audit.service';

export async function list(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query;
    const result = await DocService.listDocuments({
      page:           parseInt(qs(q.page)  ?? '1',  10),
      limit:          parseInt(qs(q.limit) ?? '20', 10),
      search:         qs(q.search),
      category:       qs(q.category),
      classification: qs(q.classification),
      status:         qs(q.status),
      sortBy:         (qs(q.sortBy)    ?? 'createdAt') as never,
      sortOrder:      (qs(q.sortOrder) ?? 'desc')      as 'asc' | 'desc',
    }, req.user!.clearanceLevel);
    res.json(ok(result));
  } catch (e: unknown) { next(e); }
}

export async function getOne(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const doc = await DocService.getDocument(req.params.id, req.user!.clearanceLevel);
    await createAuditLog({ userId: req.user!.sub, action: 'READ', entity: 'Document', entityId: req.params.id, documentId: doc.id });
    res.json(ok(doc));
  } catch (e: unknown) { next(e); }
}

export async function create(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const doc = await DocService.createDocument(req.body as never, req.user!.sub);
    await createAuditLog({ userId: req.user!.sub, action: 'CREATE', entity: 'Document', entityId: doc.id, documentId: doc.id, metadata: { docId: doc.docId, title: doc.title } });
    res.status(201).json(ok(doc, 'Document created'));
  } catch (e: unknown) { next(e); }
}

export async function update(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const doc = await DocService.updateDocument(req.params.id, req.body as never, req.user!.sub, req.user!.role);
    await createAuditLog({ userId: req.user!.sub, action: 'UPDATE', entity: 'Document', entityId: req.params.id, documentId: doc.id });
    res.json(ok(doc, 'Document updated'));
  } catch (e: unknown) { next(e); }
}

export async function submitReview(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const doc = await DocService.submitForReview(req.params.id, req.user!.sub);
    await createAuditLog({ userId: req.user!.sub, action: 'UPDATE', entity: 'Document', entityId: req.params.id, metadata: { action: 'submit_for_review' } });
    res.json(ok(doc, 'Submitted for review'));
  } catch (e: unknown) { next(e); }
}

export async function publish(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const doc = await DocService.publishDocument(req.params.id, req.user!.sub);
    await createAuditLog({ userId: req.user!.sub, action: 'PUBLISH', entity: 'Document', entityId: req.params.id, documentId: doc.id });
    res.json(ok(doc, 'Document published'));
  } catch (e: unknown) { next(e); }
}

export async function archive(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const doc = await DocService.archiveDocument(req.params.id);
    await createAuditLog({ userId: req.user!.sub, action: 'UPDATE', entity: 'Document', entityId: req.params.id, metadata: { action: 'archive' } });
    res.json(ok(doc, 'Document archived'));
  } catch (e: unknown) { next(e); }
}

export async function remove(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await DocService.deleteDocument(req.params.id);
    await createAuditLog({ userId: req.user!.sub, action: 'DELETE', entity: 'Document', entityId: req.params.id });
    res.json(ok(null, 'Document deleted'));
  } catch (e: unknown) { next(e); }
}

export async function download(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await DocService.trackDownload(req.params.id);
    await createAuditLog({ userId: req.user!.sub, action: 'DOWNLOAD', entity: 'Document', entityId: req.params.id });
    res.json(ok(null, 'Download tracked'));
  } catch (e: unknown) { next(e); }
}

export async function stats(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json(ok(await DocService.getDocumentStats()));
  } catch (e: unknown) { next(e); }
}
