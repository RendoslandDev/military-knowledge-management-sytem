export type Page =
  | 'dashboard'
  | 'knowledge'
  | 'courses'
  | 'users'
  | 'roles'
  | 'rbac'
  | 'chain'
  | 'field-reports'
  | 'settings';

export type DocStatus = 'published' | 'review' | 'draft' | 'archived';
export type DocClassification = 'Unclassified' | 'Restricted' | 'Confidential' | 'Secret';
export type DocCategory =
  | 'Tactics'
  | 'Combat'
  | 'Strategy'
  | 'Training'
  | 'Logistics'
  | 'Intelligence'
  | 'Medical'
  | 'Leadership'
  | 'Safety';

export type UserStatus = 'active' | 'inactive' | 'pending' | 'suspended';
export type UserRole = 'Instructor' | 'Trainee' | 'Admin' | 'SME' | 'Commander' | 'Field' | 'IT';

export type CourseStatus = 'active' | 'draft' | 'archived' | 'suspended';

export type AccessLevel = 'W' | 'R' | 'A' | '—';

export type RoleTier = 'Strategic' | 'Management' | 'Operational' | 'Participant' | 'Support';

export type KnowledgeType = 'Explicit' | 'Tacit' | 'Institutional';

// ─── Entities ──────────────────────────────────────────────────────────────

export interface Document {
  id: string;
  title: string;
  category: DocCategory;
  author: string;
  authorInitials: string;
  date: string;
  views: number;
  downloads: number;
  status: DocStatus;
  classification: DocClassification;
  keywords: string[];
  summary: string;
  body: string;
  lastUpdated: string;
  version: string;
}

export interface User {
  id: string;
  name: string;
  rank: string;
  unit: string;
  role: UserRole;
  status: UserStatus;
  email: string;
  coursesEnrolled: number;
  coursesCompleted: number;
  progress: number;
  joined: string;
  lastActive: string;
  clearanceLevel: DocClassification;
  initials: string;
}

export interface CourseModule {
  id: string;
  title: string;
  duration: string;
  completed: boolean;
}

export interface Course {
  id: string;
  title: string;
  category: DocCategory;
  moduleCount: number;
  enrolled: number;
  completed: number;
  duration: string;
  status: CourseStatus;
  instructor: string;
  nextSession: string;
  description: string;
  modules: CourseModule[];
}

export interface Role {
  id: string;
  title: string;
  systemRole: string;
  tier: RoleTier;
  badgeClass: string;
  description: string;
  permissions: string[];
}

export interface Permission {
  id: string;
  label: string;
  category: string;
}

export interface RbacEntry extends Permission {
  instructor: AccessLevel;
  trainee: AccessLevel;
  admin: AccessLevel;
  km: AccessLevel;
  sme: AccessLevel;
  field: AccessLevel;
  it: AccessLevel;
  commander: AccessLevel;
}

export interface KnowledgeStep {
  level: string;
  type: string;
  gives: string;
  color: string;
  description: string;
  outputs: string[];
  militaryContext: string;
}

export interface ActivityItem {
  time: string;
  text: string;
  dotColor: string;
  type: 'upload' | 'review' | 'enroll' | 'flag' | 'system' | 'approve';
}

export interface AuthUser {
  name: string;
  initials: string;
  role: string;
  rank: string;
}
