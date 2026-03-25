import { useState, useMemo } from 'react';
import { COURSES } from '../data';
import type { Course } from '../types';
import { categoryBadgeClass } from '../utils';
import { SearchInput, Select, StatusBadge, EmptyState } from '../components/UI';

// ── Static options ────────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: 'All' },
  { label: 'Active',       value: 'active' },
  { label: 'Draft',        value: 'draft' },
  { label: 'Archived',     value: 'archived' },
];

const CATEGORY_OPTIONS = [
  { label: 'All Categories', value: 'All' },
  ...Array.from(new Set(COURSES.map(c => c.category))).map(c => ({ label: c, value: c })),
];

// Mock student roster for enrollment
const ALL_STUDENTS = [
  { id: 'S-001', name: 'Prada Atmaja',    rank: 'Prada'    },
  { id: 'S-002', name: 'Kopda Sulistyo',  rank: 'Kopda'    },
  { id: 'S-003', name: 'Serda Wibowo',    rank: 'Serda'    },
  { id: 'S-004', name: 'Pratu Hidayat',   rank: 'Pratu'    },
  { id: 'S-005', name: 'Koptu Santoso',   rank: 'Koptu'    },
  { id: 'S-006', name: 'Sertu Rachman',   rank: 'Sertu'    },
  { id: 'S-007', name: 'Praka Nugroho',   rank: 'Praka'    },
  { id: 'S-008', name: 'Kopda Firmansyah',rank: 'Kopda'    },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={className ?? 'w-4 h-4'} fill="none" viewBox="0 0 24 24"
      stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-2.5">
      {children}
    </p>
  );
}

// ── Enroll Modal ──────────────────────────────────────────────────────────────

function EnrollModal({ course, onClose }: { course: Course; onClose: () => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [enrolled, setEnrolled] = useState(false);

  const filtered = ALL_STUDENTS.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.rank.toLowerCase().includes(search.toLowerCase())
  );

  function toggleStudent(id: string) {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  }

  function handleEnroll() {
    if (selected.length === 0) return;
    setEnrolled(true);
    setTimeout(() => { onClose(); }, 1500);
  }

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[2px]"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white border border-gray-100 rounded-2xl w-full max-w-md mx-4 overflow-hidden"
        style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.12)' }}>

        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Enroll students</h3>
              <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{course.title}</p>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100
                         text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0 ml-4"
            >
              <Icon path="M6 18L18 6M6 6l12 12" className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Search */}
          <div className="relative mt-4">
            <Icon path="M21 21l-4.35-4.35M17 11A6 6 0 111 11a6 6 0 0116 0z"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-300 pointer-events-none" />
            <input
              type="text"
              placeholder="Search personnel…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full h-8 pl-8 pr-3 text-xs text-gray-800 bg-gray-50 border border-gray-100
                         rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-1
                         transition-shadow placeholder:text-gray-300"
            />
          </div>
        </div>

        {/* Student list */}
        <div className="px-3 py-2 max-h-60 overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8">No personnel found</p>
          ) : (
            filtered.map(student => {
              const isSelected = selected.includes(student.id);
              return (
                <button
                  key={student.id}
                  onClick={() => toggleStudent(student.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left
                              transition-colors mb-0.5 ${
                    isSelected ? 'bg-gray-900' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px]
                                   font-medium flex-shrink-0 ${
                    isSelected ? 'bg-white text-gray-900' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {student.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-medium truncate ${isSelected ? 'text-white' : 'text-gray-800'}`}>
                      {student.name}
                    </p>
                    <p className={`text-[10px] ${isSelected ? 'text-gray-300' : 'text-gray-400'}`}>
                      {student.rank}
                    </p>
                  </div>
                  {isSelected && (
                    <Icon path="M5 13l4 4L19 7" className="w-3.5 h-3.5 text-white flex-shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between gap-3">
          <p className="text-xs text-gray-400">
            {selected.length > 0
              ? `${selected.length} student${selected.length > 1 ? 's' : ''} selected`
              : 'Select students to enroll'
            }
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="h-8 px-3.5 text-xs font-medium text-gray-500 border border-gray-200
                         rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleEnroll}
              disabled={selected.length === 0 || enrolled}
              className={`h-8 px-4 text-xs font-medium rounded-lg transition-all
                          disabled:opacity-40 disabled:cursor-not-allowed ${
                enrolled
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-900 text-white hover:bg-gray-700 active:scale-[0.98]'
              }`}
            >
              {enrolled ? '✓ Enrolled' : `Enroll ${selected.length > 0 ? `(${selected.length})` : ''}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Course Card ───────────────────────────────────────────────────────────────

function CourseCard({
  course,
  onEnroll,
}: {
  course: Course;
  onEnroll: (course: Course) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const pct = Math.round((course.completed / course.enrolled) * 100);

  return (
    <div className={`bg-white border rounded-xl overflow-hidden transition-all duration-200 ${
      expanded ? 'border-gray-300' : 'border-gray-100 hover:border-gray-200'
    }`}>

      {/* Card header — always visible */}
      <button
        className="w-full text-left p-5 transition-colors hover:bg-gray-50/50"
        onClick={() => setExpanded(v => !v)}
      >
        {/* Top row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0 pr-3">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium mb-2
                              ${categoryBadgeClass(course.category)}`}>
              {course.category}
            </span>
            <h3 className="text-sm font-medium text-gray-900 leading-snug">{course.title}</h3>
            <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">{course.description}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <StatusBadge status={course.status} />
            <div className={`w-5 h-5 flex items-center justify-center rounded-md
                             text-gray-400 bg-gray-100 transition-transform duration-200 ${
              expanded ? 'rotate-45' : ''
            }`}>
              <Icon path="M12 4v16m8-8H4" className="w-3 h-3" />
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {([
            ['Modules',  course.moduleCount],
            ['Enrolled', course.enrolled],
            ['Duration', course.duration],
          ] as [string, string | number][]).map(([label, value]) => (
            <div key={label}>
              <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
              <p className="text-sm font-medium text-gray-800">{value}</p>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div>
          <div className="flex justify-between text-[10px] mb-1.5">
            <span className="text-gray-400">Completion</span>
            <span className="font-medium text-gray-700">{pct}%</span>
          </div>
          <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gray-900 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="border-t border-gray-100 bg-gray-50/50 px-5 py-4">

          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 mb-4">
            {([
              ['Instructor',  course.instructor],
              ['Next session', course.nextSession],
              ['Course ID',   course.id],
              ['Completed',   `${course.completed} / ${course.enrolled}`],
            ] as [string, string][]).map(([label, value]) => (
              <div key={label}>
                <p className="text-[10px] text-gray-400 mb-0.5">{label}</p>
                <p className={`text-xs font-medium text-gray-800 ${
                  label === 'Course ID' ? 'font-mono text-gray-600' : ''
                }`}>
                  {value}
                </p>
              </div>
            ))}
          </div>

          {/* Modules */}
          {course.modules.length > 0 && (
            <div className="mb-4">
              <SectionLabel>Modules</SectionLabel>
              <div className="space-y-1.5">
                {course.modules.map(mod => (
                  <div key={mod.id} className="flex items-center gap-2.5">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${
                      mod.completed
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-200 text-gray-400'
                    }`}>
                      {mod.completed
                        ? <Icon path="M5 13l4 4L19 7" className="w-2.5 h-2.5" />
                        : <span className="w-1.5 h-1.5 rounded-full bg-gray-400 block" />
                      }
                    </div>
                    <span className={`text-xs flex-1 ${mod.completed ? 'text-gray-700' : 'text-gray-500'}`}>
                      {mod.title}
                    </span>
                    <span className="text-[10px] text-gray-400">{mod.duration}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            <button className="h-7 px-3 text-xs font-medium text-white bg-gray-900 rounded-lg
                               hover:bg-gray-700 transition-colors active:scale-[0.97]">
              View course
            </button>
            <button className="h-7 px-3 text-xs font-medium text-gray-600 border border-gray-200
                               bg-white rounded-lg hover:bg-gray-50 transition-colors">
              Edit
            </button>
            <button
              onClick={() => onEnroll(course)}
              className="h-7 px-3 text-xs font-medium text-gray-600 border border-gray-200
                         bg-white rounded-lg hover:bg-gray-50 transition-colors ml-auto
                         flex items-center gap-1.5"
            >
              <Icon path="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                className="w-3 h-3" />
              Enroll students
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function CoursesPage() {
  const [search, setSearch]     = useState('');
  const [status, setStatus]     = useState('All');
  const [category, setCategory] = useState('All');
  const [enrollTarget, setEnrollTarget] = useState<Course | null>(null);

  const filtered = useMemo(() => COURSES.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = !search ||
      c.title.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      c.instructor.toLowerCase().includes(q);
    const matchStatus = status === 'All' || c.status === status;
    const matchCat    = category === 'All' || c.category === category;
    return matchSearch && matchStatus && matchCat;
  }), [search, status, category]);

  const totalEnrolled  = COURSES.reduce((s, c) => s + c.enrolled, 0);
  const totalCompleted = COURSES.reduce((s, c) => s + c.completed, 0);
  const completionRate = Math.round((totalCompleted / totalEnrolled) * 100);

  return (
    <div className="p-6 space-y-4">

      {/* ── Summary strip ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total courses', value: COURSES.length },
          { label: 'Active',        value: COURSES.filter(c => c.status === 'active').length },
          { label: 'Total enrolled', value: totalEnrolled },
          { label: 'Completion rate', value: `${completionRate}%` },
        ].map(s => (
          <div key={s.label}
            className="bg-white border border-gray-100 rounded-xl px-4 py-3
                       flex items-center justify-between">
            <p className="text-xs text-gray-400">{s.label}</p>
            <p className="text-xl font-semibold text-gray-900">{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── Toolbar ────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search courses, instructors…"
          className="flex-1"
        />
        <Select value={category} onChange={setCategory} options={CATEGORY_OPTIONS} className="w-44" />
        <Select value={status}   onChange={setStatus}   options={STATUS_OPTIONS}   className="w-36" />
        <button
          className="h-9 px-4 text-xs font-medium text-white bg-gray-900 rounded-lg
                     hover:bg-gray-700 transition-colors active:scale-[0.98] flex-shrink-0
                     flex items-center gap-1.5"
        >
          <Icon path="M12 4v16m8-8H4" className="w-3.5 h-3.5" />
          New course
        </button>
      </div>

      {/* Result count */}
      <p className="text-xs text-gray-400">
        {filtered.length} course{filtered.length !== 1 ? 's' : ''} found
      </p>

      {/* ── Course grid ────────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <EmptyState message="No courses match your search." />
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {filtered.map(course => (
            <CourseCard
              key={course.id}
              course={course}
              onEnroll={setEnrollTarget}
            />
          ))}
        </div>
      )}

      {/* ── Enroll Modal ───────────────────────────────────────────────────── */}
      {enrollTarget && (
        <EnrollModal
          course={enrollTarget}
          onClose={() => setEnrollTarget(null)}
        />
      )}
    </div>
  );
}