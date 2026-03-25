import { useEffect } from 'react';
import { useState } from 'react';
import { AppProvider, useApp } from './hooks/useApp';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { NotificationProvider } from './hooks/useNotifications';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import DocDetail from './components/DocDetail';
import UserDetail from './components/UserDetail';
import CommandPalette from './components/CommandPalette';
import Dashboard from './pages/Dashboard';
import KnowledgeBase from './pages/KnowledgeBase';
import CoursesPage from './pages/CoursesPage';
import UsersPage from './pages/UsersPage';
import RolesPage from './pages/RolesPage';
import RbacPage from './pages/RbacPage';
import KnowledgeChainPage from './pages/KnowledgeChainPage';
import FieldReportsPage from './pages/FieldReportsPage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import type { Page } from './types';

const PAGE_META: Record<Page, { title: string; subtitle: string }> = {
  dashboard:       { title: 'Operations Dashboard',     subtitle: 'FY 2026 · Q1 Report · Updated 06:00 hrs' },
  knowledge:       { title: 'Knowledge Repository',     subtitle: '148 documents · All classification levels' },
  courses:         { title: 'Training & Courses',       subtitle: '8 programmes · 204 trainees enrolled' },
  users:           { title: 'User Management',          subtitle: 'Personnel roster' },
  roles:           { title: 'Roles & Responsibilities', subtitle: '8 system roles across 5 tiers' },
  rbac:            { title: 'RBAC Permission Matrix',   subtitle: 'Role-based access control — 19 permissions × 8 roles' },
  chain:           { title: 'Knowledge Value Chain',    subtitle: 'What knowledge gives — the full framework' },
  'field-reports': { title: 'Field Reports',            subtitle: 'Submit and review operational field reports' },
  settings:        { title: 'Settings',                 subtitle: 'Profile, notifications, security & system' },
};

// 1. AppShell accepts onLogout
function AppShell({ onLogout }: { onLogout: () => void }) {
  const { page, setPage, detailDoc, setDetailDoc, detailUser, setDetailUser } = useApp();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const meta = PAGE_META[page];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setPaletteOpen(v => !v); }
      if (e.key === 'Escape') setPaletteOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const renderPage = () => {
    switch (page) {
      case 'dashboard':     return <Dashboard />;
      case 'knowledge':     return <KnowledgeBase />;
      case 'courses':       return <CoursesPage />;
      case 'users':         return <UsersPage />;
      case 'roles':         return <RolesPage />;
      case 'rbac':          return <RbacPage />;
      case 'chain':         return <KnowledgeChainPage />;
      case 'field-reports': return <FieldReportsPage />;
      case 'settings':      return <SettingsPage />;
      default:              return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* 2. onLogout forwarded into TopBar */}
        <TopBar
          title={meta.title}
          subtitle={meta.subtitle}
          onOpenPalette={() => setPaletteOpen(true)}
          onSettings={() => setPage('settings')}
          onLogout={onLogout}
        />
        <main className="flex-1 overflow-y-auto bg-gray-50">{renderPage()}</main>
      </div>
      {detailDoc  && <DocDetail  doc={detailDoc}   onClose={() => setDetailDoc(null)} />}
      {detailUser && <UserDetail user={detailUser} onClose={() => setDetailUser(null)} />}
      {paletteOpen && (
        <CommandPalette
          onNavigate={p => { setPage(p); setPaletteOpen(false); }}
          onClose={() => setPaletteOpen(false)}
        />
      )}
    </div>
  );
}

function AuthGate() {
  // 3. Pull logout out of useAuth
  const { user, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm text-gray-500 font-medium">Loading MilKMS…</p>
        </div>
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return (
    <NotificationProvider>
      <AppProvider>
        {/* 4. logout passed as onLogout prop */}
        <AppShell onLogout={logout} />
      </AppProvider>
    </NotificationProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}