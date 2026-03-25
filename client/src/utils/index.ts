import type { DocCategory, DocStatus, UserStatus, AccessLevel } from '../types';

export function categoryBadgeClass(cat: DocCategory | string): string {
  const map: Record<string, string> = {
    Tactics:      'badge-green',
    Combat:       'badge-red',
    Strategy:     'badge-blue',
    Training:     'badge-amber',
    Logistics:    'badge-teal',
    Intelligence: 'badge-purple',
    Medical:      'badge-green',
    Leadership:   'badge-blue',
    Safety:       'badge-amber',
  };
  return map[cat] ?? 'badge-gray';
}

export function statusBadgeClass(status: DocStatus | UserStatus | string): string {
  const map: Record<string, string> = {
    published: 'badge-green',
    active:    'badge-green',
    review:    'badge-amber',
    pending:   'badge-amber',
    draft:     'badge-gray',
    inactive:  'badge-gray',
    archived:  'badge-gray',
    suspended: 'badge-red',
  };
  return map[status] ?? 'badge-gray';
}

export function accessLevelClass(level: AccessLevel): string {
  const map: Record<AccessLevel, string> = {
    W:  'bg-p-100 text-p-800',
    R:  'bg-blue-50 text-blue-700',
    A:  'bg-amber-50 text-amber-700',
    '—': 'bg-gray-50 text-gray-300',
  };
  return map[level];
}

export function initials(name: string): string {
  return name.split(',').map(p => p.trim()[0] ?? '').join('').toUpperCase();
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function formatNumber(n: number): string {
  return n.toLocaleString();
}

export function truncate(str: string, len: number): string {
  return str.length > len ? `${str.slice(0, len)}…` : str;
}

export function pluralize(n: number, singular: string, plural?: string): string {
  return `${n} ${n === 1 ? singular : (plural ?? `${singular}s`)}`;
}
