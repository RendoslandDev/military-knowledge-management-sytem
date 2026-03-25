import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useApp } from '../hooks/useApp';
import { dashboardApi, documentsApi, type DashboardStats, type Document as ApiDocument } from '../lib/api';
import { DOCUMENTS, ACTIVITY_FEED } from '../data';
import { StatCard, CategoryBadge, StatusBadge } from '../components/UI';
import type { Document } from '../types';

export default function Dashboard() {
  const { setPage, setDetailDoc } = useApp();
  const [stats, setStats]         = useState<DashboardStats | null>(null);
  const [apiDocs, setApiDocs]     = useState<ApiDocument[]>([]);
  const [apiOk, setApiOk]         = useState(false);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardApi.get().then(d => { setStats(d); setApiOk(true); }).catch(() => {}),
      documentsApi.list({ limit: 5, sortBy: 'views', sortOrder: 'desc' }).then(r => setApiDocs(r.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const summary = stats?.summary;
  const chartData = stats?.charts.documentsByCategory.map(r => ({
    label: r.category.charAt(0) + r.category.slice(1).toLowerCase(), value: r.count,
  })) ?? [
    { label: 'Tactics', value: 38 }, { label: 'Strategy', value: 24 },
    { label: 'Logistics', value: 19 }, { label: 'Combat', value: 31 },
    { label: 'Intel', value: 16 }, { label: 'Training', value: 20 }, { label: 'Medical', value: 12 },
  ];

  const topDocs = apiDocs.length > 0 ? apiDocs : [];

  return (
    <div className="p-6 space-y-5 page-fade">
      {!apiOk && !loading && (
        <div className="flex items-center gap-2.5 px-4 py-2.5 bg-amber-50 border border-amber-100 rounded-lg text-xs text-amber-700">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
          <span><strong>API offline</strong> — showing seed data. Run <code className="font-mono bg-amber-100 px-1 rounded">npm run dev</code> in /server then refresh.</span>
        </div>
      )}
      {apiOk && (
        <div className="flex items-center gap-2 px-4 py-2.5 bg-p-50 border border-p-100 rounded-lg text-xs text-p-700">
          <div className="w-2 h-2 rounded-full bg-p-500 animate-pulse" />
          <span>Connected to MilKMS API — showing live data</span>
        </div>
      )}

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total Documents" value={summary?.totalDocuments ?? 148} delta="+12 this month" icon="📄" />
        <StatCard label="Active Instructors" value={summary?.instructors ?? 31} delta="Across 4 units" icon="🎖️" />
        <StatCard label="Trainees Enrolled" value={summary?.totalEnrollments ?? 204} delta="+22 this cycle" icon="🎓" />
        <StatCard label="Pending Reviews" value={summary?.pendingReviews ?? 7} delta="Action required" icon="⚠️" warn />
      </div>

      <div className="grid grid-cols-5 gap-5">
        <div className="card p-5 col-span-3">
          <p className="text-sm font-bold text-gray-800 mb-0.5">Documents by Category</p>
          <p className="text-xs text-gray-400 mb-4">FY 2026 — Knowledge base distribution</p>
          <ResponsiveContainer width="100%" height={112}>
            <BarChart data={chartData} barSize={28}>
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }} cursor={{ fill: '#f0fdf4' }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="#bbf7d0" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-5 col-span-2">
          <p className="text-sm font-bold text-gray-800 mb-4">Recent Activity</p>
          <div className="space-y-3">
            {(stats?.recentActivity.slice(0, 6) ?? ACTIVITY_FEED).map((item, i) => {
              const isApi = 'action' in item;
              return (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="text-[10px] text-gray-400 font-mono flex-shrink-0 pt-0.5">
                    {isApi
                      ? new Date((item as {createdAt:string}).createdAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', hour12: false })
                      : (item as {time:string}).time}
                  </span>
                  <div className="w-1.5 h-1.5 rounded-full bg-p-400 flex-shrink-0 mt-1.5" />
                  <span className="text-xs text-gray-600 leading-snug">
                    {isApi
                      ? `${(item as {user?:{name:string}}).user?.name ?? 'System'} — ${(item as {action:string}).action} ${(item as {entity:string}).entity}`
                      : (item as {text:string}).text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="table-wrapper">
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
          <p className="text-sm font-bold text-gray-800">Most Accessed Documents</p>
          <button className="btn-outline btn-sm" onClick={() => setPage('knowledge')}>View all →</button>
        </div>
        <table className="w-full">
          <thead className="table-header"><tr>
            <th className="w-10">#</th><th>ID</th><th>Title</th><th>Category</th><th>Views</th><th>Author</th><th>Status</th>
          </tr></thead>
          <tbody>
            {topDocs.length > 0
              ? topDocs.map((d, i) => (
                <tr key={d.id} className="table-row" onClick={() => setDetailDoc(d as unknown as Document)}>
                  <td className="text-p-600 font-bold text-xs">{i+1}</td>
                  <td><span className="text-xs font-mono font-bold text-p-600">{d.docId}</span></td>
                  <td className="font-medium text-gray-900">{d.title}</td>
                  <td><CategoryBadge cat={d.category}/></td>
                  <td className="text-gray-500">{d.views}</td>
                  <td className="text-gray-500">{d.author?.name ?? '—'}</td>
                  <td><StatusBadge status={d.status}/></td>
                </tr>
              ))
              : DOCUMENTS.slice(0,5).map((d,i) => (
                <tr key={d.id} className="table-row" onClick={() => setDetailDoc(d)}>
                  <td className="text-p-600 font-bold text-xs">{i+1}</td>
                  <td><span className="text-xs font-mono font-bold text-p-600">{d.id}</span></td>
                  <td className="font-medium text-gray-900">{d.title}</td>
                  <td><CategoryBadge cat={d.category}/></td>
                  <td className="text-gray-500">{d.views}</td>
                  <td className="text-gray-500">{d.author}</td>
                  <td><StatusBadge status={d.status}/></td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          {title:'Pending Reviews', count: summary?.pendingReviews ?? 7, desc:'Documents awaiting KM approval', btn:'Review now', page:'knowledge' as const, color:'text-amber-600'},
          {title:'Active Courses', count: summary?.activeCourses ?? 7, desc:'Training programmes running', btn:'View courses', page:'courses' as const, color:'text-p-600'},
          {title:'Pending Reports', count: summary?.pendingReports ?? 2, desc:'Field reports to review', btn:'View reports', page:'field-reports' as const, color:'text-blue-600'},
        ].map(q => (
          <div key={q.title} className="card p-4">
            <div className="flex items-start justify-between mb-2">
              <p className="section-label">{q.title}</p>
              <span className={`text-2xl font-bold ${q.color}`}>{q.count}</span>
            </div>
            <p className="text-xs text-gray-400 mb-3">{q.desc}</p>
            <button className="btn-outline btn-sm w-full" onClick={() => setPage(q.page)}>{q.btn}</button>
          </div>
        ))}
      </div>
    </div>
  );
}
