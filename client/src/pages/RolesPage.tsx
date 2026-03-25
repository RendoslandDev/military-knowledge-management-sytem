import { useState } from 'react';
import { ROLES } from '../data';
import type { RoleTier } from '../types';

const TIER_ORDER: RoleTier[] = ['Strategic', 'Management', 'Operational', 'Participant', 'Support'];

const TIER_COLORS: Record<RoleTier, string> = {
  Strategic: 'text-rose-600 bg-rose-50 border-rose-200',
  Management: 'text-amber-700 bg-amber-50 border-amber-200',
  Operational: 'text-p-600 bg-p-50 border-p-200',
  Participant: 'text-blue-700 bg-blue-50 border-blue-200',
  Support: 'text-purple-700 bg-purple-50 border-purple-200',
};

const TIER_DOT: Record<RoleTier, string> = {
  Strategic: 'bg-rose-400',
  Management: 'bg-amber-400',
  Operational: 'bg-p-600',
  Participant: 'bg-blue-400',
  Support: 'bg-purple-400',
};

export default function RolesPage() {
  const [openId, setOpenId] = useState<string | null>('instructor');

  return (
    <div className="p-6 page-fade space-y-6">
      {/* Tier legend */}
      <div className="card p-4">
        <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-3">System Tiers</p>
        <div className="flex flex-wrap gap-3">
          {TIER_ORDER.map(tier => (
            <div key={tier} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold ${TIER_COLORS[tier]}`}>
              <div className={`w-2 h-2 rounded-full ${TIER_DOT[tier]}`} />
              {tier}
            </div>
          ))}
        </div>
      </div>

      {/* Roles grouped by tier */}
      {TIER_ORDER.map(tier => {
        const rolesInTier = ROLES.filter(r => r.tier === tier);
        if (rolesInTier.length === 0) return null;
        return (
          <div key={tier}>
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-2.5 h-2.5 rounded-full ${TIER_DOT[tier]}`} />
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{tier} Tier</p>
              <div className="flex-1 h-px bg-gray-100" />
              <span className="text-xs text-gray-400">{rolesInTier.length} role{rolesInTier.length > 1 ? 's' : ''}</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {rolesInTier.map(role => {
                const isOpen = openId === role.id;
                return (
                  <div key={role.id} className="card overflow-hidden hover:border-p-300 transition-all duration-150">
                    <button
                      className="w-full text-left p-5 hover:bg-p-50 transition-colors duration-100"
                      onClick={() => setOpenId(isOpen ? null : role.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-bold text-gray-900">{role.title}</span>
                            <span className={`badge ${role.badgeClass}`}>{role.tier}</span>
                          </div>
                          <p className="text-xs text-p-600 font-semibold">{role.systemRole}</p>
                          <p className="text-xs text-gray-400 mt-1 line-clamp-2">{role.description}</p>
                        </div>
                        <span className="text-gray-400 text-lg ml-3 mt-0.5">{isOpen ? '−' : '+'}</span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-gray-100 bg-p-50 px-5 py-4 animate-fade-up">
                        <p className="text-[11px] text-gray-400 uppercase tracking-wide font-bold mb-2">
                          System Permissions
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {role.permissions.map(perm => (
                            <span key={perm} className="badge badge-green">{perm}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Summary table */}
      <div className="table-wrapper">
        <div className="px-5 py-3.5 border-b border-gray-100">
          <p className="text-sm font-bold text-gray-900">Quick Reference</p>
        </div>
        <table className="w-full">
          <thead className="table-header">
            <tr>
              <th>Role</th>
              <th>System Function</th>
              <th>Tier</th>
              <th>Permissions</th>
            </tr>
          </thead>
          <tbody>
            {ROLES.map(role => (
              <tr
                key={role.id}
                className="table-row"
                onClick={() => setOpenId(openId === role.id ? null : role.id)}
              >
                <td>
                  <div className="flex items-center gap-2">
                    <span className={`badge ${role.badgeClass}`}>{role.title}</span>
                  </div>
                </td>
                <td className="text-gray-600 max-w-[220px] truncate">{role.systemRole}</td>
                <td>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${TIER_COLORS[role.tier]}`}>
                    {role.tier}
                  </span>
                </td>
                <td className="text-gray-500">{role.permissions.length} permissions</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
