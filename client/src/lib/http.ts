// ─── Base HTTP client ─────────────────────────────────────────────────────────

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api/v1';

const TOKEN_KEY   = 'milkms_access_token';
const REFRESH_KEY = 'milkms_refresh_token';

export const tokenStore = {
  getAccess:  () => localStorage.getItem(TOKEN_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  setTokens:  (access: string, refresh: string) => {
    localStorage.setItem(TOKEN_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  },
  clearTokens: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

// ─── ApiError ─────────────────────────────────────────────────────────────────

export class ApiError extends Error {
  statusCode: number;
  details: unknown;
  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

// ─── Core fetch ───────────────────────────────────────────────────────────────

interface RequestOptions extends Omit<RequestInit, 'body'> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body?: any;
  params?: Record<string, string | number | boolean | undefined>;
  skipAuth?: boolean;
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { body, params, skipAuth = false, ...fetchOpts } = opts;

  const url = new URL(`${API_BASE}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
    });
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOpts.headers as Record<string, string>),
  };
  if (!skipAuth) {
    const token = tokenStore.getAccess();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url.toString(), {
    ...fetchOpts,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && !skipAuth) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      headers['Authorization'] = `Bearer ${tokenStore.getAccess()}`;
      const retry = await fetch(url.toString(), {
        ...fetchOpts, headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      return handleResponse<T>(retry);
    }
    tokenStore.clearTokens();
    throw new ApiError(401, 'Session expired — please log in again');
  }

  return handleResponse<T>(res);
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({})) as { success?: boolean; error?: string; details?: unknown; data?: unknown };
  if (!res.ok || data.success === false) {
    throw new ApiError(res.status, data.error ?? `HTTP ${res.status}`, data.details);
  }
  return (data.data ?? data) as T;
}

async function tryRefresh(): Promise<boolean> {
  const refreshToken = tokenStore.getRefresh();
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    const data = await res.json() as { data?: { accessToken?: string } };
    if (!res.ok || !data.data?.accessToken) return false;
    localStorage.setItem(TOKEN_KEY, data.data.accessToken);
    return true;
  } catch { return false; }
}

export const http = {
  get:    <T>(path: string, opts?: RequestOptions)                     => request<T>(path, { method: 'GET',    ...opts }),
  post:   <T>(path: string, body?: unknown, opts?: RequestOptions)     => request<T>(path, { method: 'POST',   body, ...opts }),
  patch:  <T>(path: string, body?: unknown, opts?: RequestOptions)     => request<T>(path, { method: 'PATCH',  body, ...opts }),
  delete: <T>(path: string, opts?: RequestOptions)                     => request<T>(path, { method: 'DELETE', ...opts }),
};
