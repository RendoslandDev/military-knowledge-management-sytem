import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { authApi, type AuthUser, ApiError } from '../lib/api';
import { tokenStore } from '../lib/http';

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  login: (serviceNumber: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]       = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);   // true on mount while we verify token
  const [error, setError]     = useState<string | null>(null);

  // On mount — restore session from stored token
  useEffect(() => {
    const token = tokenStore.getAccess();
    if (!token) { setLoading(false); return; }

    authApi.me()
      .then(me => setUser(me))
      .catch(() => {
        tokenStore.clearTokens();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(serviceNumber: string, password: string): Promise<void> {
    setError(null);
    setLoading(true);
    try {
      const result = await authApi.login(serviceNumber, password);
      setUser(result.user);
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : 'Login failed');
      throw e;
    } finally {
      setLoading(false);
    }
  }

  async function logout(): Promise<void> {
    await authApi.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, clearError: () => setError(null) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}

export function useRequireAuth(): AuthUser {
  const { user } = useAuth();
  if (!user) throw new Error('Not authenticated');
  return user;
}
