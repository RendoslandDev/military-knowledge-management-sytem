import { useState } from 'react';
import type { Page } from '../types';
import { useApp } from '../hooks/useApp';
import { CURRENT_USER } from '../data';

interface NavItem {
  key: Page;
  label: string;
  iconPath: string;
  badge?: number;
  group: string;
  subItems?: SubItem[];
}

interface SubItem {
  key: string;
  label: string;
  iconPath: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    group: 'main',
    iconPath: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  },
  {
    key: 'knowledge',
    label: 'Data Pedoman',
    group: 'knowledge',
    iconPath: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  },
  {
    key: 'courses',
    label: 'Training & Courses',
    group: 'knowledge',
    badge: 3,
    iconPath: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  },
  {
    key: 'field-reports',
    label: 'Field Reports',
    group: 'knowledge',
    iconPath: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
    subItems: [
      { key: 'reports-intel', label: 'Intel Reports', iconPath: 'M9 12h6m-6 4h6' },
      { key: 'reports-ops',   label: 'Ops Reports',   iconPath: 'M9 12h6m-6 4h6' },
      { key: 'reports-archive', label: 'Archive',     iconPath: 'M9 12h6m-6 4h6' },
    ],
  },
  {
    key: 'users',
    label: 'Data Pengguna',
    group: 'admin',
    iconPath: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
  },
  {
    key: 'roles',
    label: 'Roles & Access',
    group: 'admin',
    iconPath: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
  },
  {
    key: 'rbac',
    label: 'Master Data',
    group: 'admin',
    iconPath: 'M4 6h16M4 10h16M4 14h16M4 18h16',
  },
  {
    key: 'chain',
    label: 'Knowledge Chain',
    group: 'insights',
    iconPath: 'M13 10V3L4 14h7v7l9-11h-7z',
  },
  {
    key: 'settings',
    label: 'Settings',
    group: 'system',
    iconPath: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
  },
];

const GROUP_LABELS: Record<string, string> = {
  main: '',
  knowledge: 'Knowledge base',
  admin: 'Administration',
  insights: 'Insights',
  system: 'System',
};

const GROUPS = ['main', 'knowledge', 'admin', 'insights', 'system'];

function NavIcon({ path, className }: { path: string; className?: string }) {
  return (
    <svg
      className={className ?? 'w-[15px] h-[15px]'}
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

export default function Sidebar() {
  const { page, setPage } = useApp();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [activeSubPage, setActiveSubPage] = useState<string | null>(null);

  function handleNavClick(item: NavItem) {
    if (item.subItems) {
      setOpenGroups(prev => ({ ...prev, [item.key]: !prev[item.key] }));
      setPage(item.key);
      setActiveSubPage(null);
    } else {
      setPage(item.key);
      setActiveSubPage(null);
    }
  }

  function handleSubClick(parentKey: Page, subKey: string) {
    setPage(parentKey);
    setActiveSubPage(subKey);
  }

  function handleRailClick(item: NavItem) {
    if (item.subItems) {
      setOpenGroups(prev => ({ ...prev, [item.key]: true }));
    }
    setPage(item.key);
    setActiveSubPage(null);
  }

  const activeItem = NAV_ITEMS.find(n => n.key === page);
  const panelTitle = activeSubPage
    ? activeItem?.subItems?.find(s => s.key === activeSubPage)?.label ?? 'Menu'
    : activeItem?.label ?? 'Menu';

  return (
    <aside className="flex h-screen flex-shrink-0 sticky top-0">
      {/* ── Icon rail ── */}
      <div className="w-14 bg-white border-r border-gray-100 flex flex-col items-center py-3 gap-0.5">
        {/* Logo mark */}
        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center mb-3 flex-shrink-0">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>

        {GROUPS.map((group, gi) => {
          const items = NAV_ITEMS.filter(n => n.group === group);
          return (
            <div key={group} className="w-full flex flex-col items-center gap-0.5">
              {gi > 0 && <div className="w-5 h-px bg-gray-100 my-1.5" />}
              {items.map(item => {
                const isActive = page === item.key;
                return (
                  <button
                    key={item.key}
                    title={item.label}
                    onClick={() => handleRailClick(item)}
                    className={`relative w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
                    }`}
                  >
                    <NavIcon path={item.iconPath} />
                    {item.badge && (
                      <span className="absolute top-1 right-1 w-[7px] h-[7px] bg-red-500 rounded-full border-[1.5px] border-white" />
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}

        <div className="flex-1" />

        {/* User avatar in rail */}
        <button className="w-7 h-7 rounded-full bg-gray-100 border border-gray-200 text-[10px] font-medium text-gray-500 flex items-center justify-center hover:bg-gray-200 transition-colors">
          {CURRENT_USER.initials}
        </button>
      </div>

      {/* ── Expanded label panel ── */}
      <div className="w-52 bg-white border-r border-gray-100 flex flex-col h-full">
        {/* Panel header */}
        <div className="px-4 py-4 border-b border-gray-100 flex items-center gap-2">
          <svg className="w-3.5 h-3.5 text-gray-900 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
          </svg>
          <span className="text-sm font-medium text-gray-900 truncate">{panelTitle}</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-2 overflow-y-auto">
          {GROUPS.map(group => {
            const items = NAV_ITEMS.filter(n => n.group === group);
            const label = GROUP_LABELS[group];
            return (
              <div key={group} className="mb-0.5">
                {label && (
                  <p className="text-[11px] font-medium text-gray-400 px-2 pt-3 pb-1">
                    {label}
                  </p>
                )}
                <div className="space-y-px">
                  {items.map(item => {
                    const isActive = page === item.key && !activeSubPage;
                    const isOpen = openGroups[item.key];
                    return (
                      <div key={item.key}>
                        <button
                          onClick={() => handleNavClick(item)}
                          className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-left transition-colors ${
                            isActive
                              ? 'bg-gray-900 text-white'
                              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                          }`}
                        >
                          <NavIcon
                            path={item.iconPath}
                            className={`w-[15px] h-[15px] flex-shrink-0 ${isActive ? 'text-white' : 'text-gray-400'}`}
                          />
                          <span className="flex-1 text-[13px]">{item.label}</span>
                          {item.badge && (
                            <span
                              className={`text-[11px] font-medium rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5 ${
                                isActive
                                  ? 'bg-white text-gray-900'
                                  : 'bg-gray-900 text-white'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                          {item.subItems && (
                            <span className={`text-base leading-none ${isActive ? 'text-white' : 'text-gray-400'}`}>
                              {isOpen ? '−' : '+'}
                            </span>
                          )}
                        </button>

                        {/* Sub-items */}
                        {item.subItems && isOpen && (
                          <div className="ml-[18px] mt-px border-l border-gray-200 pl-2 space-y-px">
                            {item.subItems.map(sub => {
                              const isSubActive = activeSubPage === sub.key;
                              return (
                                <button
                                  key={sub.key}
                                  onClick={() => handleSubClick(item.key, sub.key)}
                                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-colors ${
                                    isSubActive
                                      ? 'bg-gray-100 text-gray-900'
                                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                                  }`}
                                >
                                  <NavIcon
                                    path={sub.iconPath}
                                    className={`w-3 h-3 flex-shrink-0 ${isSubActive ? 'text-gray-600' : 'text-gray-400'}`}
                                  />
                                  <span className={`text-[12px] ${isSubActive ? 'font-medium' : ''}`}>
                                    {sub.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="px-3 py-3 border-t border-gray-100">
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
            <div className="w-7 h-7 rounded-full bg-gray-100 border border-gray-200 text-[10px] font-medium text-gray-600 flex items-center justify-center flex-shrink-0">
              {CURRENT_USER.initials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-gray-700 truncate leading-tight">
                {CURRENT_USER.name}
              </div>
              <div className="text-[10px] text-gray-400 leading-tight">{CURRENT_USER.role}</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}