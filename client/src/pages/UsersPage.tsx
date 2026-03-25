import { useState, useMemo } from 'react';
import { useApp } from '../hooks/useApp';
import { USERS } from '../data';
import { SearchInput, Select, Avatar, StatusBadge, ProgressBar, EmptyState } from '../components/UI';

const ROLE_OPTIONS = [
  { label: 'All Roles', value: 'All' },
  { label: 'Instructor', value: 'Instructor' },
  { label: 'Trainee', value: 'Trainee' },
  { label: 'SME', value: 'SME' },
  { label: 'Admin', value: 'Admin' },
  { label: 'Commander', value: 'Commander' },
];

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: 'All' },
  { label: 'Active', value: 'active' },
  { label: 'Pending', value: 'pending' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Suspended', value: 'suspended' },
];

const ROLE_BADGE: Record<string, string> = {
  Instructor: 'badge-green',
  Trainee: 'badge-blue',
  SME: 'badge-teal',
  Admin: 'badge-red',
  Commander: 'badge-rose',
  Field: 'badge-gray',
  IT: 'badge-purple',
};

export default function UsersPage() {
  const { setDetailUser } = useApp();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'progress' | 'lastActive'>('name');

  const filtered = useMemo(() => {
    let result = USERS.filter(u => {
      const matchSearch = search === '' ||
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.unit.toLowerCase().includes(search.toLowerCase()) ||
        u.rank.toLowerCase().includes(search.toLowerCase()) ||
        u.id.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase());
      const matchRole = roleFilter === 'All' || u.role === roleFilter;
      const matchStatus = statusFilter === 'All' || u.status === statusFilter;
      return matchSearch && matchRole && matchStatus;
    });

    result = [...result].sort((a, b) => {
      if (sortBy === 'progress') return b.progress - a.progress;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });

    return result;
  }, [search, roleFilter, statusFilter, sortBy]);

  const activeCount = USERS.filter(u => u.status === 'active').length;
  const pendingCount = USERS.filter(u => u.status === 'pending').length;
  const avgProgress = Math.round(USERS.reduce((s, u) => s + u.progress, 0) / USERS.length);

  return (
    <div className="p-6 space-y-4 page-fade">
      {/* Summary */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Users', value: USERS.length, color: 'text-p-600' },
          { label: 'Active', value: activeCount, color: 'text-p-600' },
          { label: 'Pending Activation', value: pendingCount, color: 'text-amber-600' },
          { label: 'Avg. Progress', value: `${avgProgress}%`, color: 'text-blue-600' },
        ].map(s => (
          <div key={s.label} className="card px-4 py-3 flex items-center justify-between">
            <p className="text-xs text-gray-400 font-medium">{s.label}</p>
            <span className={`text-xl font-bold ${s.color}`}>{s.value}</span>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by name, rank, unit, ID…" className="flex-1" />
        <Select value={roleFilter} onChange={setRoleFilter} options={ROLE_OPTIONS} className="w-36" />
        <Select value={statusFilter} onChange={setStatusFilter} options={STATUS_OPTIONS} className="w-36" />
        <Select
          value={sortBy}
          onChange={v => setSortBy(v as typeof sortBy)}
          options={[
            { label: 'Sort: Name', value: 'name' },
            { label: 'Sort: Progress', value: 'progress' },
          ]}
          className="w-36"
        />
        <button className="btn-primary flex-shrink-0">+ Enroll User</button>
      </div>

      <p className="text-xs text-gray-400">{filtered.length} user{filtered.length !== 1 ? 's' : ''} found</p>

      {filtered.length === 0 ? (
        <EmptyState message="No users match your search criteria." />
      ) : (
        <div className="table-wrapper">
          <table className="w-full">
            <thead className="table-header">
              <tr>
                <th>Service No.</th>
                <th>Name</th>
                <th>Rank</th>
                <th>Unit</th>
                <th>Role</th>
                <th>Clearance</th>
                <th>Progress</th>
                <th>Status</th>
                <th>Last Active</th>
                <th className="w-20"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => (
                <tr
                  key={user.id}
                  className="table-row"
                  onClick={() => setDetailUser(user)}
                >
                  <td>
                    <span className="text-xs font-mono font-bold text-p-600">{user.id}</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={user.name} />
                      <span className="font-semibold text-gray-900">{user.name}</span>
                    </div>
                  </td>
                  <td className="text-gray-500">{user.rank}</td>
                  <td className="text-gray-500">{user.unit}</td>
                  <td>
                    <span className={`badge ${ROLE_BADGE[user.role] ?? 'badge-gray'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-gray text-[10px]">{user.clearanceLevel}</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2" style={{ minWidth: 100 }}>
                      <ProgressBar value={user.progress} className="flex-1" />
                      <span className="text-[10px] text-gray-400 font-semibold w-8 text-right">
                        {user.progress}%
                      </span>
                    </div>
                  </td>
                  <td><StatusBadge status={user.status} /></td>
                  <td className="text-gray-400 text-xs">{user.lastActive}</td>
                  <td onClick={e => e.stopPropagation()}>
                    <button className="btn-outline btn-xs">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
