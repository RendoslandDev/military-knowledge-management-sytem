import { useState, useMemo } from 'react';
import { RBAC_MATRIX, ROLE_COLS, ROLE_LABELS } from '../data';
import type { AccessLevel } from '../types';

// ── Static data ───────────────────────────────────────────────────────────────

const CATEGORIES = Array.from(new Set(RBAC_MATRIX.map(p => p.category)));

const ACCESS_LEGEND: { level: AccessLevel; label: string; bg: string; text: string }[] = [
  { level: 'W', label: 'Write',  bg: 'bg-gray-900',   text: 'text-white'      },
  { level: 'R', label: 'Read',   bg: 'bg-blue-100',   text: 'text-blue-800'   },
  { level: 'A', label: 'Admin',  bg: 'bg-amber-100',  text: 'text-amber-800'  },
  { level: '—', label: 'None',   bg: 'bg-gray-50',    text: 'text-gray-300'   },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function countAccess(role: typeof ROLE_COLS[number]) {
  return RBAC_MATRIX.reduce(
    (acc, row) => {
      const v = row[role] as AccessLevel;
      if (v === 'W') acc.W++;
      else if (v === 'R') acc.R++;
      else if (v === 'A') acc.A++;
      return acc;
    },
    { W: 0, R: 0, A: 0 }
  );
}

function AccessCell({ value, highlighted }: { value: AccessLevel; highlighted: boolean }) {
  const entry = ACCESS_LEGEND.find(l => l.level === value) ?? ACCESS_LEGEND[3];
  return (
    <td className={`px-1 py-2 text-center transition-colors ${highlighted ? 'bg-gray-50' : ''}`}>
      <span className={`inline-flex items-center justify-center w-7 h-6 rounded text-[11px]
                        font-medium ${entry.bg} ${entry.text}`}>
        {value}
      </span>
    </td>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function RbacPage() {
  const [highlightRole, setHighlightRole] = useState<string | null>(null);
  const [filterCat, setFilterCat]         = useState('All');

  const filtered = useMemo(
    () => filterCat === 'All' ? RBAC_MATRIX : RBAC_MATRIX.filter(r => r.category === filterCat),
    [filterCat]
  );

  function toggleHighlight(role: string) {
    setHighlightRole(prev => prev === role ? null : role);
  }

  return (
    <div className="p-6 space-y-4">

      {/* ── Role summary cards ─────────────────────────────────────────────── */}
      {[ROLE_COLS.slice(0, 4), ROLE_COLS.slice(4)].map((row, ri) => (
        <div key={ri} className="grid grid-cols-4 gap-3">
          {row.map(role => {
            const counts    = countAccess(role);
            const isActive  = highlightRole === role;
            return (
              <button
                key={role}
                onClick={() => toggleHighlight(role)}
                className={`bg-white border rounded-xl p-3.5 text-left transition-all duration-150 ${
                  isActive
                    ? 'border-gray-900 bg-gray-50'
                    : 'border-gray-100 hover:border-gray-200'
                }`}
              >
                <p className={`text-xs font-medium mb-2.5 ${isActive ? 'text-gray-900' : 'text-gray-600'}`}>
                  {ROLE_LABELS[role]}
                </p>
                <div className="flex gap-1.5 flex-wrap">
                  <span className="bg-gray-900 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                    W:{counts.W}
                  </span>
                  <span className="bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.5 rounded font-medium">
                    R:{counts.R}
                  </span>
                  <span className="bg-amber-100 text-amber-800 text-[10px] px-1.5 py-0.5 rounded font-medium">
                    A:{counts.A}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ))}

      {/* ── Matrix ─────────────────────────────────────────────────────────── */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">

        {/* Toolbar */}
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-4 flex-wrap">
          <p className="text-sm font-medium text-gray-900">Permission matrix</p>

          {/* Category filter */}
          <div className="flex gap-1.5 flex-wrap">
            {['All', ...CATEGORIES].map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCat(cat)}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-colors ${
                  filterCat === cat
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-3 ml-auto">
            {ACCESS_LEGEND.map(({ level, label, bg, text }) => (
              <div key={level} className="flex items-center gap-1.5">
                <span className={`inline-flex items-center justify-center w-6 h-5 rounded
                                  text-[10px] font-medium ${bg} ${text}`}>
                  {level}
                </span>
                <span className="text-[11px] text-gray-400 hidden lg:inline">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: 760 }}>
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase
                               tracking-widest text-gray-400" style={{ width: 220 }}>
                  Permission
                </th>
                {ROLE_COLS.map(role => (
                  <th
                    key={role}
                    onClick={() => toggleHighlight(role)}
                    className={`text-center px-1 py-2.5 text-[11px] font-medium cursor-pointer
                                transition-colors select-none ${
                      highlightRole === role
                        ? 'text-gray-900 bg-gray-100'
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                    style={{ width: 68 }}
                  >
                    {ROLE_LABELS[role]}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {CATEGORIES
                .filter(cat => filterCat === 'All' || cat === filterCat)
                .map(cat => (
                  <>
                    {/* Category row */}
                    <tr key={`cat-${cat}`}>
                      <td
                        colSpan={ROLE_COLS.length + 1}
                        className="px-4 py-2 text-[10px] font-semibold text-gray-400
                                   uppercase tracking-widest bg-gray-50 border-y border-gray-100"
                      >
                        {cat}
                      </td>
                    </tr>

                    {/* Permission rows */}
                    {filtered
                      .filter(p => p.category === cat)
                      .map((perm, pi, arr) => (
                        <tr
                          key={perm.id}
                          className={`transition-colors hover:bg-gray-50/80 ${
                            pi < arr.length - 1 ? 'border-b border-gray-50' : ''
                          }`}
                        >
                          <td className="px-4 py-2.5 text-xs text-gray-700">{perm.label}</td>
                          {ROLE_COLS.map(role => (
                            <AccessCell
                              key={role}
                              value={perm[role] as AccessLevel}
                              highlighted={highlightRole === role}
                            />
                          ))}
                        </tr>
                      ))}
                  </>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}