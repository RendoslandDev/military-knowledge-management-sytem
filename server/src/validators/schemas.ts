import { z } from 'zod';

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  serviceNumber: z.string().min(1, 'Service number is required'),
  password:      z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  serviceNumber: z.string().min(3).max(20),
  name:          z.string().min(2).max(100),
  rank:          z.string().min(1).max(30),
  unit:          z.string().min(1).max(100),
  email:         z.string().email(),
  password:      z.string().min(8, 'Password must be at least 8 characters'),
  role:          z.enum(['INSTRUCTOR','TRAINEE','ADMIN','KNOWLEDGE_MANAGER','SME','FIELD_PERSONNEL','IT_DEVELOPER','COMMANDER']).optional(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

// ─── Documents ────────────────────────────────────────────────────────────────

export const createDocumentSchema = z.object({
  docId:          z.string().min(1).max(20),
  title:          z.string().min(3).max(200),
  category:       z.enum(['TACTICS','COMBAT','STRATEGY','TRAINING','LOGISTICS','INTELLIGENCE','MEDICAL','LEADERSHIP','SAFETY']),
  classification: z.enum(['UNCLASSIFIED','RESTRICTED','CONFIDENTIAL','SECRET']).default('UNCLASSIFIED'),
  summary:        z.string().min(10).max(1000),
  body:           z.string().min(20),
  keywords:       z.array(z.string()).min(1).max(10),
  version:        z.string().default('1.0'),
});

export const updateDocumentSchema = createDocumentSchema.partial().omit({ docId: true });

export const documentQuerySchema = z.object({
  page:           z.string().optional().transform(v => parseInt(v ?? '1', 10)),
  limit:          z.string().optional().transform(v => Math.min(parseInt(v ?? '20', 10), 100)),
  search:         z.string().optional(),
  category:       z.string().optional(),
  classification: z.string().optional(),
  status:         z.string().optional(),
  sortBy:         z.enum(['title','views','downloads','createdAt','updatedAt']).optional().default('createdAt'),
  sortOrder:      z.enum(['asc','desc']).optional().default('desc'),
});

// ─── Users ────────────────────────────────────────────────────────────────────

export const updateUserSchema = z.object({
  name:          z.string().min(2).max(100).optional(),
  rank:          z.string().min(1).max(30).optional(),
  unit:          z.string().min(1).max(100).optional(),
  email:         z.string().email().optional(),
  role:          z.enum(['INSTRUCTOR','TRAINEE','ADMIN','KNOWLEDGE_MANAGER','SME','FIELD_PERSONNEL','IT_DEVELOPER','COMMANDER']).optional(),
  status:        z.enum(['ACTIVE','INACTIVE','PENDING','SUSPENDED']).optional(),
  clearanceLevel:z.enum(['UNCLASSIFIED','RESTRICTED','CONFIDENTIAL','SECRET']).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword:     z.string().min(8),
});

export const userQuerySchema = z.object({
  page:    z.string().optional().transform(v => parseInt(v ?? '1', 10)),
  limit:   z.string().optional().transform(v => Math.min(parseInt(v ?? '20', 10), 100)),
  search:  z.string().optional(),
  role:    z.string().optional(),
  status:  z.string().optional(),
  sortBy:  z.enum(['name','rank','createdAt','lastActiveAt']).optional().default('name'),
  sortOrder: z.enum(['asc','desc']).optional().default('asc'),
});

// ─── Courses ──────────────────────────────────────────────────────────────────

export const createCourseSchema = z.object({
  courseId:    z.string().min(1).max(20),
  title:       z.string().min(3).max(200),
  description: z.string().min(10),
  category:    z.enum(['TACTICS','COMBAT','STRATEGY','TRAINING','LOGISTICS','INTELLIGENCE','MEDICAL','LEADERSHIP','SAFETY']),
  duration:    z.string().min(1),
  nextSession: z.string().datetime().optional(),
  modules:     z.array(z.object({
    title:    z.string().min(1),
    duration: z.string().min(1),
    order:    z.number().int().min(1),
    content:  z.string().optional(),
  })).optional(),
});

export const updateCourseSchema = createCourseSchema.partial().omit({ courseId: true });

// ─── Enrollments ──────────────────────────────────────────────────────────────

export const enrollSchema = z.object({
  courseId: z.string().min(1),
  userId:   z.string().optional(), // admin can enroll on behalf of user
});

export const updateProgressSchema = z.object({
  progress: z.number().int().min(0).max(100),
});

// ─── Assessments ──────────────────────────────────────────────────────────────

export const createAssessmentSchema = z.object({
  moduleId:   z.string().min(1),
  title:      z.string().min(3).max(200),
  type:       z.enum(['QUIZ','EXAM','SIMULATION','PRACTICAL']).default('QUIZ'),
  passMark:   z.number().int().min(0).max(100).default(70),
  timeLimit:  z.number().int().positive().optional(),
  questions:  z.array(z.object({
    id:       z.string(),
    text:     z.string().min(1),
    type:     z.enum(['MCQ','TRUE_FALSE','SHORT_ANSWER']),
    options:  z.array(z.string()).optional(),
    answer:   z.string().or(z.array(z.string())),
    marks:    z.number().int().positive().default(1),
  })),
});

export const submitAssessmentSchema = z.object({
  answers: z.array(z.object({
    questionId: z.string(),
    answer:     z.string().or(z.array(z.string())),
  })),
});

export const gradeSubmissionSchema = z.object({
  score:    z.number().int().min(0).max(100),
  feedback: z.string().optional(),
});

// ─── Field Reports ────────────────────────────────────────────────────────────

export const createFieldReportSchema = z.object({
  title:           z.string().min(3).max(200),
  unit:            z.string().min(1).max(100),
  operationDate:   z.string().datetime(),
  location:        z.string().min(1).max(200),
  category:        z.enum(['TACTICS','COMBAT','STRATEGY','TRAINING','LOGISTICS','INTELLIGENCE','MEDICAL','LEADERSHIP','SAFETY']),
  classification:  z.enum(['UNCLASSIFIED','RESTRICTED','CONFIDENTIAL','SECRET']).default('UNCLASSIFIED'),
  priority:        z.enum(['LOW','NORMAL','HIGH','URGENT']).default('NORMAL'),
  summary:         z.string().min(20),
  lessonsLearned:  z.string().optional(),
  recommendations: z.string().optional(),
});

export const updateFieldReportSchema = createFieldReportSchema.partial();

// ─── Types inferred from schemas ──────────────────────────────────────────────

export type LoginInput             = z.infer<typeof loginSchema>;
export type RegisterInput          = z.infer<typeof registerSchema>;
export type CreateDocumentInput    = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentInput    = z.infer<typeof updateDocumentSchema>;
export type DocumentQuery          = z.infer<typeof documentQuerySchema>;
export type UpdateUserInput        = z.infer<typeof updateUserSchema>;
export type UserQuery              = z.infer<typeof userQuerySchema>;
export type CreateCourseInput      = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput      = z.infer<typeof updateCourseSchema>;
export type EnrollInput            = z.infer<typeof enrollSchema>;
export type CreateAssessmentInput  = z.infer<typeof createAssessmentSchema>;
export type SubmitAssessmentInput  = z.infer<typeof submitAssessmentSchema>;
export type CreateFieldReportInput = z.infer<typeof createFieldReportSchema>;

// Missing export alias
export type UpdateFieldReportInput = z.infer<typeof updateFieldReportSchema>;
