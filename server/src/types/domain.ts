/**
 * KMS domain types — mirrors the Prisma schema enums.
 * Importing from here instead of @prisma/client keeps the codebase
 * decoupled from Prisma's generated client and works without DB access.
 *
 * At runtime with a real DB, Prisma will generate these identical values.
 */

// ─── Role & Access ────────────────────────────────────────────────────────────

export type UserRole =
  | 'INSTRUCTOR'
  | 'TRAINEE'
  | 'ADMIN'
  | 'KNOWLEDGE_MANAGER'
  | 'SME'
  | 'FIELD_PERSONNEL'
  | 'IT_DEVELOPER'
  | 'COMMANDER';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'SUSPENDED';

export type ClearanceLevel =
  | 'UNCLASSIFIED'
  | 'RESTRICTED'
  | 'CONFIDENTIAL'
  | 'SECRET';

// ─── Documents ────────────────────────────────────────────────────────────────

export type DocStatus = 'DRAFT' | 'REVIEW' | 'PUBLISHED' | 'ARCHIVED';

export type DocCategory =
  | 'TACTICS'
  | 'COMBAT'
  | 'STRATEGY'
  | 'TRAINING'
  | 'LOGISTICS'
  | 'INTELLIGENCE'
  | 'MEDICAL'
  | 'LEADERSHIP'
  | 'SAFETY';

export type Classification =
  | 'UNCLASSIFIED'
  | 'RESTRICTED'
  | 'CONFIDENTIAL'
  | 'SECRET';

// ─── Courses ──────────────────────────────────────────────────────────────────

export type CourseStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED' | 'SUSPENDED';

export type EnrollmentStatus =
  | 'ENROLLED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'DROPPED';

// ─── Assessments ──────────────────────────────────────────────────────────────

export type AssessmentType = 'QUIZ' | 'EXAM' | 'SIMULATION' | 'PRACTICAL';

// ─── Field Reports ────────────────────────────────────────────────────────────

export type FieldReportStatus = 'SUBMITTED' | 'REVIEW' | 'PUBLISHED' | 'ARCHIVED';

export type FieldReportPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

// ─── System ───────────────────────────────────────────────────────────────────

export type NotificationType = 'SUCCESS' | 'ERROR' | 'WARNING' | 'INFO';

export type AuditAction =
  | 'CREATE'
  | 'READ'
  | 'UPDATE'
  | 'DELETE'
  | 'LOGIN'
  | 'LOGOUT'
  | 'PUBLISH'
  | 'APPROVE'
  | 'REJECT'
  | 'ENROLL'
  | 'SUBMIT'
  | 'DOWNLOAD';

// ─── Prisma query helper types (slim stand-ins) ───────────────────────────────

export type WhereInput    = Record<string, unknown>;
export type SelectInput   = Record<string, unknown>;
export type OrderByInput  = Record<string, unknown>;
export type PrismaFilter  = Record<string, unknown>;

// ─── Prisma namespace shim (used in service where clauses) ────────────────────
// When prisma generate runs against a real DB, the real Prisma namespace
// replaces this. The shapes here are permissive but satisfy TypeScript.

export namespace Prisma {
  export type DocumentSelect                  = Record<string, unknown>;
  export type DocumentWhereInput             = Record<string, unknown>;
  export type DocumentOrderByWithRelationInput = Record<string, unknown>;
  export type UserSelect                      = Record<string, unknown>;
  export type UserWhereInput                 = Record<string, unknown>;
  export type UserOrderByWithRelationInput    = Record<string, unknown>;
  export type CourseSelect                    = Record<string, unknown>;
  export type CourseWhereInput               = Record<string, unknown>;
  export type CourseOrderByWithRelationInput  = Record<string, unknown>;
  export type FieldReportSelect              = Record<string, unknown>;
  export type FieldReportWhereInput          = Record<string, unknown>;
  export type EnumDocCategoryFilter          = Record<string, unknown>;
}
