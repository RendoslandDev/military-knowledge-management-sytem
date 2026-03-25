import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Page, Document, User } from '../types';
import { CURRENT_USER } from '../data';

interface AppState {
  page: Page;
  setPage: (p: Page) => void;
  detailDoc: Document | null;
  setDetailDoc: (d: Document | null) => void;
  detailUser: User | null;
  setDetailUser: (u: User | null) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  currentUser: User;
  login: (user: User) => void;
  logout: () => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [page, setPage] = useState<Page>('dashboard');
  const [detailDoc, setDetailDoc] = useState<Document | null>(null);
  const [detailUser, setDetailUser] = useState<User | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState<User>(CURRENT_USER);

  const navigate = (p: Page) => {
    setPage(p);
    setDetailDoc(null);
    setDetailUser(null);
  };

  const login = (user: User) => {
    setCurrentUser(user);
    setPage('dashboard');
    setDetailDoc(null);
    setDetailUser(null);
  };

  const logout = () => {
    setCurrentUser(CURRENT_USER);
    setPage('dashboard');
    setDetailDoc(null);
    setDetailUser(null);
  };

  return (
    <AppContext.Provider value={{
      page, setPage: navigate,
      detailDoc, setDetailDoc,
      detailUser, setDetailUser,
      sidebarOpen, setSidebarOpen,
      currentUser, login, logout,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}