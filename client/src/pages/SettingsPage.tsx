import { useState } from 'react';
import { CURRENT_USER } from '../data';

interface Toggle {
  id: string;
  label: string;
  description: string;
  value: boolean;
}

const PROFILE_FIELDS = [
  { id: 'name',  label: 'Full Name',  type: 'text',  value: CURRENT_USER.name },
  { id: 'rank',  label: 'Rank',       type: 'text',  value: CURRENT_USER.rank },
  { id: 'role',  label: 'Role',       type: 'text',  value: CURRENT_USER.role },
  { id: 'email', label: 'Email',      type: 'email', value: 'j.harris@mil.gov' },
  { id: 'unit',  label: 'Unit',       type: 'text',  value: '2nd Trg Bn' },
];

const TABS = [
  {
    id: 'profile',
    label: 'Profile',
    iconPath: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    iconPath: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 00-9.33-5.01A6 6 0 006 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9',
  },
  {
    id: 'security',
    label: 'Security',
    iconPath: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
  },
  {
    id: 'system',
    label: 'System',
    iconPath: 'M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18',
  },
] as const;

type TabId = typeof TABS[number]['id'];

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg
      className={className ?? 'w-4 h-4'}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-3">
      {children}
    </p>
  );
}

function Field({ label, type, defaultValue }: { label: string; type: string; defaultValue: string }) {
  return (
    <div>
      <label className="block text-[11px] font-medium text-gray-400 mb-1.5">{label}</label>
      <input
        type={type}
        defaultValue={defaultValue}
        className="w-full h-9 px-3 text-sm text-gray-800 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-1 transition-shadow placeholder:text-gray-300"
      />
    </div>
  );
}

export default function SettingsPage() {
  const [tab, setTab] = useState<TabId>('profile');
  const [saved, setSaved] = useState(false);

  const [toggles, setToggles] = useState<Toggle[]>([
    { id: 'email-new-doc',    label: 'New document published',  description: 'Notify when new content is added to the knowledge base.', value: true },
    { id: 'email-review',     label: 'Review request',          description: 'Alert when a document is flagged for review.',             value: true },
    { id: 'email-enrollment', label: 'Course enrollment',       description: 'Notify when users enroll in your courses.',                value: false },
    { id: 'push-activity',    label: 'In-app activity feed',    description: 'Show live updates in the dashboard feed.',                 value: true },
  ]);

  const toggle = (id: string) =>
    setToggles(prev => prev.map(t => (t.id === id ? { ...t, value: !t.value } : t)));

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="flex h-full min-h-screen bg-gray-50">
      {/* ── Left tab rail ── */}
      <aside className="w-52 bg-white border-r border-gray-100 flex flex-col flex-shrink-0 sticky top-0 h-screen">
        {/* Header */}
        <div className="px-4 py-4 border-b border-gray-100 flex items-center gap-2">
          <svg className="w-3.5 h-3.5 text-gray-900 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
          </svg>
          <span className="text-sm font-medium text-gray-900">Settings</span>
        </div>

        <nav className="flex-1 px-2 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 px-2 mb-2">
            Configuration
          </p>
          <div className="space-y-px">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-left transition-colors ${
                  tab === t.id
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                }`}
              >
                <Icon
                  path={t.iconPath}
                  className={`w-[15px] h-[15px] flex-shrink-0 ${tab === t.id ? 'text-white' : 'text-gray-400'}`}
                />
                <span className="text-[13px]">{t.label}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* User footer */}
        <div className="px-3 py-3 border-t border-gray-100">
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
            <div className="w-7 h-7 rounded-full bg-gray-100 border border-gray-200 text-[10px] font-medium text-gray-600 flex items-center justify-center flex-shrink-0">
              {CURRENT_USER.initials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-gray-700 truncate leading-tight">{CURRENT_USER.name}</div>
              <div className="text-[10px] text-gray-400 leading-tight">{CURRENT_USER.role}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 px-8 py-8 max-w-2xl">

        {/* ── Profile ── */}
        {tab === 'profile' && (
          <div className="space-y-6">
            <SectionLabel>Identity</SectionLabel>
            <div className="bg-white border border-gray-100 rounded-xl p-5">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-full bg-gray-100 border border-gray-200 text-lg font-medium text-gray-600 flex items-center justify-center flex-shrink-0">
                  {CURRENT_USER.initials}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{CURRENT_USER.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{CURRENT_USER.rank} · {CURRENT_USER.role}</p>
                  <button className="text-[11px] text-gray-400 hover:text-gray-600 mt-1 transition-colors underline underline-offset-2">
                    Change photo
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {PROFILE_FIELDS.map(f => (
                  <Field key={f.id} label={f.label} type={f.type} defaultValue={f.value} />
                ))}
              </div>
              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center gap-3">
                <button
                  onClick={handleSave}
                  className={`h-8 px-4 text-xs font-medium rounded-lg transition-colors ${
                    saved
                      ? 'bg-gray-100 text-gray-500 cursor-default'
                      : 'bg-gray-900 text-white hover:bg-gray-700'
                  }`}
                >
                  {saved ? '✓ Saved' : 'Save changes'}
                </button>
                <button className="h-8 px-4 text-xs font-medium text-gray-500 hover:text-gray-700 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Notifications ── */}
        {tab === 'notifications' && (
          <div className="space-y-6">
            <SectionLabel>Notification preferences</SectionLabel>
            <div className="bg-white border border-gray-100 rounded-xl divide-y divide-gray-50">
              {toggles.map(t => (
                <div key={t.id} className="flex items-start justify-between gap-4 px-5 py-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{t.label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{t.description}</p>
                  </div>
                  <button
                    onClick={() => toggle(t.id)}
                    className={`relative mt-0.5 flex-shrink-0 w-10 h-5 rounded-full transition-colors duration-200 ${
                      t.value ? 'bg-gray-900' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                        t.value ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={handleSave}
              className={`h-8 px-4 text-xs font-medium rounded-lg transition-colors ${
                saved
                  ? 'bg-gray-100 text-gray-500 cursor-default'
                  : 'bg-gray-900 text-white hover:bg-gray-700'
              }`}
            >
              {saved ? '✓ Saved' : 'Save preferences'}
            </button>
          </div>
        )}

        {/* ── Security ── */}
        {tab === 'security' && (
          <div className="space-y-6">
            <SectionLabel>Credentials</SectionLabel>
            <div className="bg-white border border-gray-100 rounded-xl p-5">
              <p className="text-[11px] font-medium text-gray-400 mb-4">Change password</p>
              <div className="space-y-3 max-w-sm">
                {['Current password', 'New password', 'Confirm new password'].map(label => (
                  <Field key={label} label={label} type="password" defaultValue="" />
                ))}
                <button
                  onClick={handleSave}
                  className={`mt-1 h-8 px-4 text-xs font-medium rounded-lg transition-colors ${
                    saved
                      ? 'bg-gray-100 text-gray-500 cursor-default'
                      : 'bg-gray-900 text-white hover:bg-gray-700'
                  }`}
                >
                  {saved ? '✓ Updated' : 'Update password'}
                </button>
              </div>
            </div>

            <SectionLabel>Active sessions</SectionLabel>
            <div className="bg-white border border-gray-100 rounded-xl divide-y divide-gray-50">
              {[
                { device: 'Chrome — Windows 11', location: 'Tarkwa, GH', current: true,  time: 'Active now' },
                { device: 'Safari — macOS',       location: 'Accra, GH',  current: false, time: '2 days ago' },
              ].map(s => (
                <div key={s.device} className="flex items-center justify-between px-5 py-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{s.device}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{s.location} · {s.time}</p>
                  </div>
                  {s.current ? (
                    <span className="text-[11px] font-medium text-green-700 bg-green-50 border border-green-100 px-2.5 py-0.5 rounded-full">
                      Current
                    </span>
                  ) : (
                    <button className="text-[11px] font-medium text-red-600 border border-red-100 bg-red-50 px-2.5 py-0.5 rounded-full hover:bg-red-100 transition-colors">
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── System ── */}
        {tab === 'system' && (
          <div className="space-y-6">
            <SectionLabel>System information</SectionLabel>
            <div className="bg-white border border-gray-100 rounded-xl divide-y divide-gray-50">
              {[
                ['Application',      'MilKMS v1.0.0'],
                ['Build',            'TypeScript · React 19 · Tailwind CSS 3'],
                ['Environment',      'Production'],
                ['Last backup',      '22 Mar 2026  05:00 hrs'],
                ['Database records', '148 documents · 10 users · 8 courses'],
                ['Server status',    'Operational'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between px-5 py-3">
                  <span className="text-xs text-gray-400">{k}</span>
                  <span className={`text-xs font-medium ${k === 'Server status' ? 'text-green-600' : 'text-gray-800'}`}>
                    {v}
                  </span>
                </div>
              ))}
            </div>

            <SectionLabel>Data management</SectionLabel>
            <div className="bg-white border border-gray-100 rounded-xl p-5">
              <p className="text-xs text-gray-400 mb-4">
                Export or clear system data. These actions cannot be undone.
              </p>
              <div className="flex flex-wrap gap-2">
                <button className="h-8 px-3.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  Export all data
                </button>
                <button className="h-8 px-3.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  Download audit log
                </button>
                <button className="h-8 px-3.5 text-xs font-medium text-red-600 border border-red-100 bg-red-50 rounded-lg hover:bg-red-100 transition-colors ml-auto">
                  Clear cache
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}