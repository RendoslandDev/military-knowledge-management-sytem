import { useState } from 'react';
import { useNotifications } from '../hooks/useNotifications';

interface FieldReport {
  title: string;
  unit: string;
  operationDate: string;
  location: string;
  category: string;
  classification: string;
  summary: string;
  lessonsLearned: string;
  recommendations: string;
  priority: string;
}

interface SubmittedReport {
  id: string;
  title: string;
  unit: string;
  date: string;
  status: string;
  category: string;
}

const INITIAL: FieldReport = {
  title: '', unit: '', operationDate: '', location: '',
  category: 'Tactics', classification: 'Unclassified',
  summary: '', lessonsLearned: '', recommendations: '', priority: 'Normal',
};

const INITIAL_REPORTS: SubmittedReport[] = [
  { id: 'FR-001', title: 'Urban Clearance Op — Sector 7', unit: 'Alpha Coy', date: '15 Mar 2026', status: 'published', category: 'Tactics' },
  { id: 'FR-002', title: 'Convoy Resupply Lessons', unit: 'Support Bn', date: '10 Mar 2026', status: 'review', category: 'Logistics' },
  { id: 'FR-003', title: 'Night Patrol Contact Report', unit: '3rd Trg Bn', date: '05 Mar 2026', status: 'published', category: 'Combat' },
];

export default function FieldReportsPage() {
  const [form, setForm] = useState<FieldReport>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [view, setView] = useState<'list' | 'new'>('list');
  const [reports, setReports] = useState<SubmittedReport[]>(INITIAL_REPORTS);
  const { add: addNotif } = useNotifications();

  function update(key: keyof FieldReport, val: string) {
    setForm(prev => ({ ...prev, [key]: val }));
  }

  async function handleSubmit() {
    if (!form.title || !form.summary) return;
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 800));

    const newReport: SubmittedReport = {
      id: `FR-${String(reports.length + 1).padStart(3, '0')}`,
      title: form.title,
      unit: form.unit,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'review',
      category: form.category,
    };

    setReports(prev => [newReport, ...prev]);
    setSubmitting(false);
    addNotif('success', 'Field Report Submitted', `"${form.title}" has been submitted for review.`);
    setForm(INITIAL);
    setView('list');
  }

  return (
    <div className="p-6 page-fade space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setView('list')}
            className={view === 'list' ? 'btn-primary btn-sm' : 'btn-ghost btn-sm'}
          >
            Submitted Reports
          </button>
          <button
            onClick={() => setView('new')}
            className={view === 'new' ? 'btn-primary btn-sm' : 'btn-ghost btn-sm'}
          >
            + New Report
          </button>
        </div>
        {view === 'list' && (
          <span className="badge badge-gray">{reports.length} reports</span>
        )}
      </div>

      {/* List view */}
      {view === 'list' && (
        <div className="table-wrapper animate-fade-up">
          <table className="w-full">
            <thead className="table-header">
              <tr>
                <th>Report ID</th>
                <th>Title</th>
                <th>Unit</th>
                <th>Category</th>
                <th>Date</th>
                <th>Status</th>
                <th className="w-20"></th>
              </tr>
            </thead>
            <tbody>
              {reports.map(r => (
                <tr key={r.id} className="table-row">
                  <td><span className="text-xs font-mono font-bold text-p-600">{r.id}</span></td>
                  <td className="font-medium text-gray-900">{r.title}</td>
                  <td className="text-gray-500">{r.unit}</td>
                  <td><span className="badge badge-green">{r.category}</span></td>
                  <td className="text-gray-500">{r.date}</td>
                  <td>
                    <span className={`badge ${r.status === 'published' ? 'badge-green' : 'badge-amber'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td><button className="btn-outline btn-xs">View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* New report form */}
      {view === 'new' && (
        <div className="animate-fade-up space-y-4">
          <div className="card p-6">
            <p className="text-sm font-bold text-gray-900 mb-4">Report Details</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Report Title *</label>
                <input className="input-field" placeholder="e.g. Urban Clearance Op — Sector 7" value={form.title} onChange={e => update('title', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Unit</label>
                <input className="input-field" placeholder="e.g. Alpha Coy" value={form.unit} onChange={e => update('unit', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Operation Date</label>
                <input type="date" className="input-field" value={form.operationDate} onChange={e => update('operationDate', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Location / Area</label>
                <input className="input-field" placeholder="e.g. Sector 7, Grid 4412" value={form.location} onChange={e => update('location', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Category</label>
                <select className="input-field" value={form.category} onChange={e => update('category', e.target.value)}>
                  {['Tactics','Combat','Strategy','Logistics','Intelligence','Medical','Training'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Classification</label>
                <select className="input-field" value={form.classification} onChange={e => update('classification', e.target.value)}>
                  {['Unclassified','Restricted','Confidential'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Priority</label>
                <select className="input-field" value={form.priority} onChange={e => update('priority', e.target.value)}>
                  {['Low','Normal','High','Urgent'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <p className="text-sm font-bold text-gray-900 mb-4">Report Content</p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Executive Summary *</label>
                <textarea className="input-field resize-none" rows={4} placeholder="Describe what happened, the situation, and key outcomes…" value={form.summary} onChange={e => update('summary', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Lessons Learned</label>
                <textarea className="input-field resize-none" rows={3} placeholder="What did the unit learn? What worked well or poorly?" value={form.lessonsLearned} onChange={e => update('lessonsLearned', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Recommendations</label>
                <textarea className="input-field resize-none" rows={3} placeholder="Suggestions for doctrine, training, or equipment changes…" value={form.recommendations} onChange={e => update('recommendations', e.target.value)} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn-primary"
              disabled={submitting}
              onClick={handleSubmit}
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Submitting…
                </span>
              ) : 'Submit Report'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setView('list')}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}