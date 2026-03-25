import { http, tokenStore, ApiError } from './http';

export { ApiError };

// ─── Shared types ─────────────────────────────────────────────────────────────

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  serviceNumber: string;
  name: string;
  rank: string;
  unit: string;
  email: string;
  role: string;
  status: string;
  clearanceLevel: string;
  lastActiveAt: string | null;
  createdAt: string;
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export const authApi = {
  login: async (serviceNumber: string, password: string): Promise<LoginResult> => {
    const result = await http.post<LoginResult>('/auth/login', { serviceNumber, password }, { skipAuth: true });
    tokenStore.setTokens(result.accessToken, result.refreshToken);
    return result;
  },

  register: (data: {
    serviceNumber: string; name: string; rank: string;
    unit: string; email: string; password: string;
  }) => http.post<AuthUser>('/auth/register', data, { skipAuth: true }),

  logout: async (): Promise<void> => {
    const refreshToken = tokenStore.getRefresh();
    try { await http.post('/auth/logout', { refreshToken }); } catch { /* ignore */ }
    tokenStore.clearTokens();
  },

  me: () => http.get<AuthUser & { enrollments: unknown[]; _count: Record<string, number> }>('/auth/me'),
};

// ─── Documents ────────────────────────────────────────────────────────────────

export interface Document {
  id: string;
  docId: string;
  title: string;
  category: string;
  classification: string;
  status: string;
  version: string;
  summary: string;
  body: string;
  keywords: string[];
  views: number;
  downloads: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author: { id: string; name: string; rank: string; serviceNumber: string };
  reviewer: { id: string; name: string; rank: string; serviceNumber: string } | null;
  _count: { attachments: number };
}

export interface DocumentQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  classification?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const documentsApi = {
  list: (query?: DocumentQuery) =>
    http.get<PaginatedResult<Document>>('/documents', {
      params: query as Record<string, string>,
    }),

  get: (id: string) => http.get<Document>(`/documents/${id}`),

  create: (data: {
    docId: string; title: string; category: string; classification?: string;
    summary: string; body: string; keywords: string[]; version?: string;
  }) => http.post<Document>('/documents', data),

  update: (id: string, data: Partial<{
    title: string; category: string; classification: string;
    summary: string; body: string; keywords: string[]; version: string;
  }>) => http.patch<Document>(`/documents/${id}`, data),

  submitReview: (id: string) => http.post<Document>(`/documents/${id}/submit-review`),
  publish:      (id: string) => http.post<Document>(`/documents/${id}/publish`),
  archive:      (id: string) => http.post<Document>(`/documents/${id}/archive`),
  download:     (id: string) => http.post(`/documents/${id}/download`),
  delete:       (id: string) => http.delete(`/documents/${id}`),

  stats: () => http.get<{
    total: number;
    byStatus: { status: string; _count: { id: number } }[];
    byCategory: { category: string; _count: { id: number } }[];
    topViewed: { id: string; docId: string; title: string; views: number; category: string }[];
  }>('/documents/stats'),
};

// ─── Users ────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  serviceNumber: string;
  name: string;
  rank: string;
  unit: string;
  email: string;
  role: string;
  status: string;
  clearanceLevel: string;
  lastActiveAt: string | null;
  createdAt: string;
  _count: { enrollments: number; authoredDocuments: number; fieldReports: number };
}

export interface UserQuery {
  page?: number; limit?: number; search?: string;
  role?: string; status?: string; sortBy?: string; sortOrder?: 'asc' | 'desc';
}

export const usersApi = {
  list:   (q?: UserQuery)        => http.get<PaginatedResult<User>>('/users', { params: q as Record<string, string> }),
  get:    (id: string)           => http.get<User & { enrollments: unknown[] }>(`/users/${id}`),
  update: (id: string, data: Partial<Pick<User, 'name' | 'rank' | 'unit' | 'email' | 'role' | 'status' | 'clearanceLevel'>>) =>
    http.patch<User>(`/users/${id}`, data),
  delete: (id: string)           => http.delete(`/users/${id}`),
  stats:  ()                     => http.get<{ total: number; byRole: unknown[]; byStatus: unknown[] }>('/users/stats'),
  auditLog: (page = 1, limit = 50) =>
    http.get<{ data: unknown[]; total: number }>('/users/audit-log', { params: { page, limit } }),
  changePassword: (currentPassword: string, newPassword: string) =>
    http.post('/users/change-password', { currentPassword, newPassword }),
};

// ─── Courses ──────────────────────────────────────────────────────────────────

export interface CourseModule {
  id: string; courseId: string; title: string;
  duration: string; order: number; content?: string;
}

export interface Course {
  id: string; courseId: string; title: string; description: string;
  category: string; status: string; duration: string;
  nextSession: string | null; createdAt: string; updatedAt: string;
  instructor: { id: string; name: string; rank: string; serviceNumber: string };
  modules: CourseModule[];
  _count: { enrollments: number };
}

export interface Enrollment {
  id: string; userId: string; courseId: string;
  status: string; progress: number;
  enrolledAt: string; completedAt: string | null;
  course: { courseId: string; title: string; category: string; duration: string; instructor: { name: string; rank: string } };
}

export const coursesApi = {
  list: (q?: { page?: number; limit?: number; search?: string; category?: string; status?: string }) =>
    http.get<PaginatedResult<Course>>('/courses', { params: q as Record<string, string> }),

  get:          (id: string)            => http.get<Course>(`/courses/${id}`),
  myEnrollments: ()                     => http.get<Enrollment[]>('/courses/my-enrollments'),
  create:       (data: Partial<Course> & { courseId: string; title: string }) =>
    http.post<Course>('/courses', data),
  update:       (id: string, data: Partial<Course>) => http.patch<Course>(`/courses/${id}`, data),
  publish:      (id: string)            => http.post<Course>(`/courses/${id}/publish`),
  delete:       (id: string)            => http.delete(`/courses/${id}`),
  enroll:       (id: string, userId?: string)   => http.post(`/courses/${id}/enroll`, { userId }),
  unenroll:     (id: string)            => http.delete(`/courses/${id}/enroll`),
  updateProgress: (id: string, progress: number) => http.patch(`/courses/${id}/progress`, { progress }),
  stats:        ()                      => http.get('/courses/stats'),
};

// ─── Field Reports ────────────────────────────────────────────────────────────

export interface FieldReport {
  id: string; reportId: string; title: string; unit: string;
  operationDate: string; location: string; category: string;
  classification: string; priority: string; status: string;
  summary: string; lessonsLearned: string | null; recommendations: string | null;
  createdAt: string; updatedAt: string;
  author: { id: string; name: string; rank: string; serviceNumber: string };
}

export const fieldReportsApi = {
  list: (q?: { page?: number; limit?: number; search?: string; status?: string }) =>
    http.get<PaginatedResult<FieldReport>>('/field-reports', { params: q as Record<string, string> }),
  get:     (id: string) => http.get<FieldReport>(`/field-reports/${id}`),
  create:  (data: {
    title: string; unit: string; operationDate: string; location: string;
    category: string; classification?: string; priority?: string;
    summary: string; lessonsLearned?: string; recommendations?: string;
  }) => http.post<FieldReport>('/field-reports', data),
  update:  (id: string, data: Partial<FieldReport>) => http.patch<FieldReport>(`/field-reports/${id}`, data),
  publish: (id: string) => http.post<FieldReport>(`/field-reports/${id}/publish`),
  delete:  (id: string) => http.delete(`/field-reports/${id}`),
};

// ─── Notifications ────────────────────────────────────────────────────────────

export interface Notification {
  id: string; userId: string; type: string; title: string;
  message: string; read: boolean; createdAt: string;
}

export const notificationsApi = {
  list:       (unreadOnly = false) =>
    http.get<Notification[]>('/notifications', { params: { unread: unreadOnly } }),
  markRead:   (id: string)  => http.patch<Notification>(`/notifications/${id}/read`),
  markAllRead: ()           => http.post('/notifications/mark-all'),
  delete:     (id: string)  => http.delete(`/notifications/${id}`),
};

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardStats {
  summary: {
    totalDocuments: number; totalUsers: number; activeCourses: number;
    totalEnrollments: number; pendingReviews: number; pendingReports: number;
    activeUsers: number; instructors: number; completionRate: number;
  };
  charts: {
    documentsByCategory: { category: string; count: number; views: number }[];
    coursesByCategory:   { category: string; count: number }[];
  };
  topDocuments: {
    id: string; docId: string; title: string; views: number;
    downloads: number; category: string; status: string;
    author: { name: string; rank: string };
  }[];
  recentActivity: {
    id: string; action: string; entity: string; entityId: string | null;
    user: { name: string; rank: string };
    createdAt: string; metadata: unknown;
  }[];
}

export const dashboardApi = {
  get: () => http.get<DashboardStats>('/dashboard'),
};
