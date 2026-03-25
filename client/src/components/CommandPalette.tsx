import { useState, useEffect, useRef, type KeyboardEvent } from 'react';
import { DOCUMENTS, USERS, COURSES } from '../data';
import type { Page } from '../types';

interface Result {
  id: string;
  type: 'document' | 'user' | 'course' | 'page';
  title: string;
  subtitle: string;
  page: Page;
  icon: string;
}

const PAGE_RESULTS: Result[] = [
  { id: 'p-dash',  type: 'page', title: 'Dashboard',           subtitle: 'Overview & stats',              page: 'dashboard', icon: '⊞' },
  { id: 'p-know',  type: 'page', title: 'Knowledge Repository', subtitle: 'Browse all documents',          page: 'knowledge', icon: '📄' },
  { id: 'p-crs',   type: 'page', title: 'Training & Courses',   subtitle: 'All training programmes',       page: 'courses',   icon: '📚' },
  { id: 'p-usr',   type: 'page', title: 'User Management',      subtitle: 'Personnel roster',              page: 'users',     icon: '👤' },
  { id: 'p-roles', type: 'page', title: 'Roles & Access',       subtitle: 'System role definitions',       page: 'roles',     icon: '🔐' },
  { id: 'p-rbac',  type: 'page', title: 'RBAC Matrix',          subtitle: 'Permission matrix',             page: 'rbac',      icon: '⊞' },
  { id: 'p-chain', type: 'page', title: 'Knowledge Chain',      subtitle: 'Value chain framework',         page: 'chain',     icon: '⚡' },
];

function buildIndex(): Result[] {
  const docs: Result[] = DOCUMENTS.map(d => ({
    id: d.id, type: 'document' as const,
    title: d.title, subtitle: `${d.id} · ${d.category} · ${d.author}`,
    page: 'knowledge' as Page, icon: '📄',
  }));
  const users: Result[] = USERS.map(u => ({
    id: u.id, type: 'user' as const,
    title: u.name, subtitle: `${u.id} · ${u.rank} · ${u.unit}`,
    page: 'users' as Page, icon: '👤',
  }));
  const courses: Result[] = COURSES.map(c => ({
    id: c.id, type: 'course' as const,
    title: c.title, subtitle: `${c.id} · ${c.instructor}`,
    page: 'courses' as Page, icon: '📚',
  }));
  return [...PAGE_RESULTS, ...docs, ...users, ...courses];
}

const ALL_RESULTS = buildIndex();

const TYPE_LABEL: Record<string, string> = {
  page: 'Page', document: 'Document', user: 'User', course: 'Course',
};

interface CommandPaletteProps {
  onNavigate: (page: Page) => void;
  onClose: () => void;
}

export default function CommandPalette({ onNavigate, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const results = query.trim() === ''
    ? PAGE_RESULTS
    : ALL_RESULTS.filter(r =>
        r.title.toLowerCase().includes(query.toLowerCase()) ||
        r.subtitle.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 12);

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => { setSelected(0); }, [query]);

  function handleKey(e: KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, results.length - 1)); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)); }
    if (e.key === 'Enter' && results[selected]) {
      onNavigate(results[selected].page);
      onClose();
    }
    if (e.key === 'Escape') onClose();
  }

  useEffect(() => {
    const el = listRef.current?.children[selected] as HTMLElement;
    el?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center pt-24 bg-black/40 backdrop-blur-[2px]" onClick={onClose}>
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl shadow-black/20 overflow-hidden animate-scale-in" onClick={e => e.stopPropagation()}>
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100">
          <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            ref={inputRef}
            className="flex-1 bg-transparent text-sm text-gray-900 placeholder:text-gray-400 outline-none"
            placeholder="Search documents, users, courses, pages…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKey}
          />
          <kbd className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded font-mono">ESC</kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-80 overflow-y-auto">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400">No results for "{query}"</div>
          ) : (
            <>
              {query === '' && (
                <div className="px-4 pt-3 pb-1">
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Quick navigation</p>
                </div>
              )}
              {results.map((r, i) => (
                <button
                  key={r.id}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                    i === selected ? 'bg-p-50' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => { onNavigate(r.page); onClose(); }}
                  onMouseEnter={() => setSelected(i)}
                >
                  <span className="text-base w-6 text-center">{r.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{r.title}</p>
                    <p className="text-xs text-gray-400 truncate">{r.subtitle}</p>
                  </div>
                  <span className="badge badge-gray text-[10px] flex-shrink-0">{TYPE_LABEL[r.type]}</span>
                  {i === selected && (
                    <kbd className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded font-mono">↵</kbd>
                  )}
                </button>
              ))}
            </>
          )}
        </div>

        <div className="flex items-center gap-4 px-4 py-2.5 border-t border-gray-100 bg-gray-50">
          <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
            <kbd className="bg-white border border-gray-200 rounded px-1 py-0.5 font-mono">↑↓</kbd> navigate
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
            <kbd className="bg-white border border-gray-200 rounded px-1 py-0.5 font-mono">↵</kbd> open
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
            <kbd className="bg-white border border-gray-200 rounded px-1 py-0.5 font-mono">ESC</kbd> close
          </div>
        </div>
      </div>
    </div>
  );
}
