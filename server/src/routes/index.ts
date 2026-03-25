import { Router } from 'express';
import * as AuthCtrl     from '../controllers/auth.controller';
import * as DocCtrl      from '../controllers/document.controller';
import * as UserCtrl     from '../controllers/user.controller';
import * as CourseCtrl   from '../controllers/course.controller';
import * as MiscCtrl     from '../controllers/misc.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  loginSchema, registerSchema, refreshTokenSchema,
  createDocumentSchema, updateDocumentSchema, documentQuerySchema,
  updateUserSchema, changePasswordSchema, userQuerySchema,
  createCourseSchema, updateCourseSchema, enrollSchema, updateProgressSchema,
  createAssessmentSchema, submitAssessmentSchema, gradeSubmissionSchema,
  createFieldReportSchema, updateFieldReportSchema,
} from '../validators/schemas';

// ─── Auth routes ──────────────────────────────────────────────────────────────

export const authRouter = Router();

authRouter.post('/register', validate(registerSchema),     AuthCtrl.register);
authRouter.post('/login',    validate(loginSchema),        AuthCtrl.login);
authRouter.post('/refresh',  validate(refreshTokenSchema), AuthCtrl.refresh);
authRouter.post('/logout',   authenticate,                 AuthCtrl.logout);
authRouter.get( '/me',       authenticate,                 AuthCtrl.me);

// ─── Document routes ──────────────────────────────────────────────────────────

export const documentRouter = Router();
documentRouter.use(authenticate);

documentRouter.get(  '/',                       validate(documentQuerySchema, 'query'), DocCtrl.list);
documentRouter.get(  '/stats',                  authorize('ADMIN','KNOWLEDGE_MANAGER','COMMANDER'), DocCtrl.stats);
documentRouter.get(  '/:id',                    DocCtrl.getOne);
documentRouter.post( '/',                       authorize('INSTRUCTOR','SME','KNOWLEDGE_MANAGER','ADMIN'), validate(createDocumentSchema), DocCtrl.create);
documentRouter.patch('/:id',                    validate(updateDocumentSchema), DocCtrl.update);
documentRouter.post( '/:id/submit-review',      authorize('INSTRUCTOR','SME'), DocCtrl.submitReview);
documentRouter.post( '/:id/publish',            authorize('KNOWLEDGE_MANAGER','ADMIN'), DocCtrl.publish);
documentRouter.post( '/:id/archive',            authorize('KNOWLEDGE_MANAGER','ADMIN'), DocCtrl.archive);
documentRouter.post( '/:id/download',           DocCtrl.download);
documentRouter.delete('/:id',                   authorize('KNOWLEDGE_MANAGER','ADMIN'), DocCtrl.remove);

// ─── User routes ──────────────────────────────────────────────────────────────

export const userRouter = Router();
userRouter.use(authenticate);

userRouter.get(   '/',                     authorize('ADMIN','COMMANDER','KNOWLEDGE_MANAGER'), validate(userQuerySchema, 'query'), UserCtrl.list);
userRouter.get(   '/stats',                authorize('ADMIN','COMMANDER'), UserCtrl.stats);
userRouter.get(   '/audit-log',            authorize('ADMIN'), UserCtrl.auditLog);
userRouter.get(   '/:id',                  UserCtrl.getOne);
userRouter.patch( '/:id',                  validate(updateUserSchema), UserCtrl.update);
userRouter.post(  '/change-password',      validate(changePasswordSchema), UserCtrl.changePassword);
userRouter.delete('/:id',                  authorize('ADMIN'), UserCtrl.remove);

// ─── Course routes ────────────────────────────────────────────────────────────

export const courseRouter = Router();
courseRouter.use(authenticate);

courseRouter.get(  '/',               validate({} as never, 'query'), CourseCtrl.list);
courseRouter.get(  '/stats',          authorize('ADMIN','COMMANDER','KNOWLEDGE_MANAGER'), CourseCtrl.stats);
courseRouter.get(  '/my-enrollments', CourseCtrl.myEnrollments);
courseRouter.get(  '/:id',            CourseCtrl.getOne);
courseRouter.post( '/',               authorize('INSTRUCTOR','ADMIN'), validate(createCourseSchema), CourseCtrl.create);
courseRouter.patch('/:id',            authorize('INSTRUCTOR','ADMIN','KNOWLEDGE_MANAGER'), validate(updateCourseSchema), CourseCtrl.update);
courseRouter.post( '/:id/publish',    authorize('ADMIN','KNOWLEDGE_MANAGER'), CourseCtrl.publish);
courseRouter.post( '/:id/enroll',     validate(enrollSchema), CourseCtrl.enroll);
courseRouter.delete('/:id/enroll',    CourseCtrl.unenroll);
courseRouter.patch( '/:id/progress',  validate(updateProgressSchema), CourseCtrl.updateProgress);
courseRouter.delete('/:id',           authorize('ADMIN'), CourseCtrl.remove);

// ─── Assessment routes ────────────────────────────────────────────────────────

export const assessmentRouter = Router();
assessmentRouter.use(authenticate);

assessmentRouter.post(  '/',                                 authorize('INSTRUCTOR','ADMIN'), validate(createAssessmentSchema), MiscCtrl.createAssessment);
assessmentRouter.get(   '/:id',                             MiscCtrl.getAssessment);
assessmentRouter.post(  '/:id/submit',                      authorize('TRAINEE'), validate(submitAssessmentSchema), MiscCtrl.submitAssessment);
assessmentRouter.get(   '/:id/submissions',                 authorize('INSTRUCTOR','ADMIN'), MiscCtrl.getSubmissions);
assessmentRouter.post(  '/submissions/:submissionId/grade', authorize('INSTRUCTOR','ADMIN'), validate(gradeSubmissionSchema), MiscCtrl.gradeSubmission);

// ─── Field report routes ──────────────────────────────────────────────────────

export const fieldReportRouter = Router();
fieldReportRouter.use(authenticate);

fieldReportRouter.get(  '/',       MiscCtrl.listFieldReports);
fieldReportRouter.get(  '/:id',    MiscCtrl.getFieldReport);
fieldReportRouter.post( '/',       authorize('FIELD_PERSONNEL','INSTRUCTOR','SME'), validate(createFieldReportSchema), MiscCtrl.createFieldReport);
fieldReportRouter.patch('/:id',    validate(updateFieldReportSchema), MiscCtrl.updateFieldReport);
fieldReportRouter.post( '/:id/publish', authorize('KNOWLEDGE_MANAGER','ADMIN'), MiscCtrl.publishFieldReport);
fieldReportRouter.delete('/:id',   MiscCtrl.deleteFieldReport);

// ─── Notification routes ──────────────────────────────────────────────────────

export const notificationRouter = Router();
notificationRouter.use(authenticate);

notificationRouter.get(   '/',           MiscCtrl.getNotifications);
notificationRouter.post(  '/mark-all',   MiscCtrl.markAllNotifRead);
notificationRouter.patch( '/:id/read',   MiscCtrl.markNotifRead);
notificationRouter.delete('/:id',        MiscCtrl.deleteNotification);

// ─── Dashboard route ──────────────────────────────────────────────────────────

export const dashboardRouter = Router();
dashboardRouter.use(authenticate);
dashboardRouter.get('/', authorize('ADMIN','COMMANDER','KNOWLEDGE_MANAGER','INSTRUCTOR'), MiscCtrl.getDashboard);
