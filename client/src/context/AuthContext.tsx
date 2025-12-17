import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';

import { http } from '../api/http';

interface StoredAuth {
  token: string;
  expiresAt: string;
}

interface AuthContextValue {
  token: string | null;
  expiresAt: string | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  isLoggingIn: boolean;
  login: (passphrase: string) => Promise<void>;
  logout: () => void;
  error: string | null;
}

const STORAGE_KEY = 'suno-private-access';

const readStoredAuth = (): StoredAuth | null => {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as StoredAuth;
    if (typeof parsed.token === 'string' && typeof parsed.expiresAt === 'string') {
      return parsed;
    }
  } catch (error) {
    console.warn('Unable to parse stored auth token', error);
  }
  return null;
};

const persistAuth = (value: StoredAuth | null) => {
  if (typeof window === 'undefined') {
    return;
  }
  if (!value) {
    window.localStorage.removeItem(STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [auth, setAuth] = useState<StoredAuth | null>(() => {
    const stored = readStoredAuth();
    if (stored) {
      http.defaults.headers.common.Authorization = `Bearer ${stored.token}`;
    }
    return stored;
  });
  const [isBootstrapping, setBootstrapping] = useState(true);
  const [isLoggingIn, setLoggingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logout = useCallback(() => {
    setAuth(null);
    setError(null);
    persistAuth(null);
    delete http.defaults.headers.common.Authorization;
  }, []);

  const login = useCallback(
    async (passphrase: string) => {
      setLoggingIn(true);
      setError(null);
      try {
        const { data } = await http.post('/auth/login', { passphrase });
        const payload = data as { token: string; expiresAt: string };
        const nextAuth: StoredAuth = {
          token: payload.token,
          expiresAt: payload.expiresAt
        };
        http.defaults.headers.common.Authorization = `Bearer ${payload.token}`;
        setAuth(nextAuth);
        persistAuth(nextAuth);
      } catch (err) {
        console.error('Login failed', err);
        setError('Invalid or expired passphrase.');
        throw err;
      } finally {
        setLoggingIn(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!auth) {
      setBootstrapping(false);
      return;
    }

    const expiresAt = new Date(auth.expiresAt).getTime();
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      logout();
      setBootstrapping(false);
      return;
    }

    const ttl = expiresAt - Date.now();
    const timeoutId = window.setTimeout(() => {
      logout();
    }, ttl);

    const controller = new AbortController();
    const verifyToken = async () => {
      try {
        await http.get('/auth/verify', { signal: controller.signal });
      } catch (err) {
        if (axios.isCancel(err)) {
          return;
        }
        console.warn('Stored token rejected, forcing logout');
        logout();
      } finally {
        setBootstrapping(false);
      }
    };

    void verifyToken();

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [auth, logout]);

  useEffect(() => {
    if (auth?.token) {
      http.defaults.headers.common.Authorization = `Bearer ${auth.token}`;
    } else {
      delete http.defaults.headers.common.Authorization;
    }
  }, [auth?.token]);

  useEffect(() => {
    const responseId = http.interceptors.response.use(
      (response) => response,
      (err) => {
        if (err?.response?.status === 401) {
          logout();
        }
        return Promise.reject(err);
      }
    );
    return () => {
      http.interceptors.response.eject(responseId);
    };
  }, [logout]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setAuth(readStoredAuth());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token: auth?.token ?? null,
      expiresAt: auth?.expiresAt ?? null,
      isAuthenticated: Boolean(auth?.token),
      isBootstrapping,
      isLoggingIn,
      login,
      logout,
      error
    }),
    [auth, error, isBootstrapping, isLoggingIn, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
