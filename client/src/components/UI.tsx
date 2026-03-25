import type { ReactNode } from 'react';
import type { DocCategory, DocStatus, UserStatus } from '../types';
import { categoryBadgeClass, statusBadgeClass, initials } from '../utils';

export function CategoryBadge({ cat }: { cat: DocCategory | string }) {
  return <span className={`badge ${categoryBadgeClass(cat)}`}>{cat}</span>;
}

export function StatusBadge({ status }: { status: DocStatus | UserStatus | string }) {
  return <span className={`badge ${statusBadgeClass(status)}`}>{status}</span>;
}

interface AvatarProps { name: string; size?: 'xs' | 'sm' | 'md' | 'lg'; }
export function Avatar({ name, size = 'sm' }: AvatarProps) {
  const sizeClass = { xs: 'w-6 h-6 text-[10px]', sm: 'w-8 h-8 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-11 h-11 text-sm' }[size];
  return (
    <div className={`${sizeClass} rounded-full bg-p-100 text-p-700 font-bold flex items-center justify-center flex-shrink-0`}>
      {initials(name)}
    </div>
  );
}

export function ProgressBar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={`progress-track ${className}`}>
      <div className="progress-bar" style={{ width: `${Math.min(value, 100)}%` }} />
    </div>
  );
}

interface ModalProps { onClose: () => void; children: ReactNode; maxWidth?: string; }
export function Modal({ onClose, children, maxWidth = '700px' }: ModalProps) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth }} onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export function ModalHeader({ title, onClose, children }: { title: string; onClose: () => void; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
      <div className="flex items-center gap-2.5">
        {title && <h2 className="text-sm font-bold text-gray-800">{title}</h2>}
        {children}
      </div>
      <button onClick={onClose} className="w-7 h-7 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 text-base font-bold transition-colors">
        ×
      </button>
    </div>
  );
}

interface SearchProps { value: string; onChange: (v: string) => void; placeholder?: string; className?: string; }
export function SearchInput({ value, onChange, placeholder = 'Search…', className = '' }: SearchProps) {
  return (
    <div className={`relative ${className}`}>
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
      </svg>
      <input className="input-field pl-9" placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />
    </div>
  );
}

interface SelectProps { value: string; onChange: (v: string) => void; options: { label: string; value: string }[]; className?: string; }
export function Select({ value, onChange, options, className = '' }: SelectProps) {
  return (
    <select className={`select-field ${className}`} value={value} onChange={e => onChange(e.target.value)}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function EmptyState({ message = 'No results found.' }: { message?: string }) {
  return (
    <div className="text-center py-16">
      <div className="w-12 h-12 bg-p-50 rounded-full flex items-center justify-center mx-auto mb-3">
        <svg className="w-5 h-5 text-p-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
        </svg>
      </div>
      <p className="text-sm text-gray-400">{message}</p>
    </div>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="section-label">{children}</p>;
}

interface StatCardProps { label: string; value: number | string; delta: string; icon: string; warn?: boolean; }
export function StatCard({ label, value, delta, icon, warn = false }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-3">
        <p className="section-label">{label}</p>
        <span className="text-xl leading-none">{icon}</span>
      </div>
      <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
      <p className={`text-xs font-medium ${warn ? 'text-amber-600' : 'text-p-600'}`}>{delta}</p>
    </div>
  );
}

interface ExpandableProps { isOpen: boolean; onClick: () => void; header: ReactNode; children: ReactNode; className?: string; }
export function Expandable({ isOpen, onClick, header, children, className = '' }: ExpandableProps) {
  return (
    <div className={`card overflow-hidden transition-all duration-150 hover:border-p-200 ${className}`}>
      <button onClick={onClick} className="w-full text-left p-5 hover:bg-p-50 transition-colors focus:outline-none">
        <div className="flex items-start justify-between">
          {header}
          <span className="text-gray-300 text-lg ml-3">{isOpen ? '−' : '+'}</span>
        </div>
      </button>
      {isOpen && (
        <div className="border-t border-gray-100 px-5 py-4 bg-p-50 animate-fade-up">{children}</div>
      )}
    </div>
  );
}
