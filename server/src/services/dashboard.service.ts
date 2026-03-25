import { prisma } from '../config/prisma';

export async function getDashboardStats() {
  const [
    totalDocs, totalUsers, totalCourses, totalEnrollments,
    pendingDocs, pendingReports, activeUsers,
    recentActivity, topDocuments, byDocCategory, byCourseCategory,
  ] = await Promise.all([
    prisma.document.count(),
    prisma.user.count(),
    prisma.course.count({ where: { status: 'ACTIVE' } }),
    prisma.enrollment.count(),
    prisma.document.count({ where: { status: 'REVIEW' } }),
    prisma.fieldReport.count({ where: { status: 'SUBMITTED' } }),
    prisma.user.count({ where: { status: 'ACTIVE' } }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { user: { select: { name: true, rank: true } } },
    }),
    prisma.document.findMany({
      where:   { status: 'PUBLISHED' },
      orderBy: { views: 'desc' },
      take:    5,
      select:  {
        id: true, docId: true, title: true, views: true, downloads: true,
        category: true, status: true,
        author: { select: { name: true, rank: true } },
      },
    }),
    prisma.document.groupBy({ by: ['category'], _count: { id: true }, _sum: { views: true } }),
    prisma.course.groupBy({ by: ['category'], _count: { id: true }, where: { status: 'ACTIVE' } }),
  ]);

  const completedEnrollments = await prisma.enrollment.count({ where: { status: 'COMPLETED' } });
  const completionRate = totalEnrollments > 0
    ? Math.round((completedEnrollments / totalEnrollments) * 100)
    : 0;
  const instructors = await prisma.user.count({ where: { role: 'INSTRUCTOR', status: 'ACTIVE' } });

  return {
    summary: {
      totalDocuments: totalDocs, totalUsers, activeCourses: totalCourses,
      totalEnrollments, pendingReviews: pendingDocs, pendingReports,
      activeUsers, instructors, completionRate,
    },
    charts: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      documentsByCategory: byDocCategory.map((r: any) => ({
        category: r.category, count: r._count.id, views: r._sum.views ?? 0,
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      coursesByCategory: byCourseCategory.map((r: any) => ({
        category: r.category, count: r._count.id,
      })),
    },
    topDocuments,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recentActivity: recentActivity.map((log: any) => ({
      id: log.id, action: log.action, entity: log.entity,
      entityId: log.entityId, user: log.user,
      createdAt: log.createdAt, metadata: log.metadata,
    })),
  };
}
