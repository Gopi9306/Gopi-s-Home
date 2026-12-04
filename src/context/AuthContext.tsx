import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type UserRole = 'professor' | 'owner';

export interface AuthUser {
  id: string;
  role: UserRole;
  email: string;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isDeveloperMode: boolean;
  login: (role: UserRole, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  validateServerSession: () => Promise<boolean>;
  refreshDeveloperMode: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'gopis_home_session_token';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDeveloperMode, setIsDeveloperMode] = useState<boolean>(false);

  const refreshDeveloperMode = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/mode', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const active = Boolean(data.development_mode);
        setIsDeveloperMode(active);
        return active;
      }
    } catch {
      // Ignore network errors on mode check
    }
    return false;
  }, []);

  /**
   * Server-side Session Validation
   * Never trusts local storage: Always validates cryptographic signature and expiry on the backend.
   */
  const validateServerSession = useCallback(async (): Promise<boolean> => {
    const currentToken = localStorage.getItem(TOKEN_KEY);
    if (!currentToken) {
      setUser(null);
      setToken(null);
      await refreshDeveloperMode();
      setIsLoading(false);
      return false;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    try {
      const [response] = await Promise.all([
        fetch('/api/auth/session', {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        }),
        refreshDeveloperMode(),
      ]);

      if (!response.ok) {
        try {
          const errData = await response.json();
          if (errData?.code === 'DEVELOPER_MODE_ACTIVE') {
            setIsDeveloperMode(true);
          }
        } catch {
          // Ignore non-JSON error body
        }
        // Token is invalid, expired, forged, or blocked by Developer Mode
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
        setToken(null);
        setIsLoading(false);
        return false;
      }

      const data = await response.json();
      if (data.valid && data.user) {
        setUser(data.user);
        setToken(currentToken);
        setIsLoading(false);
        return true;
      } else {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
        setToken(null);
        setIsLoading(false);
        return false;
      }
    } catch (err) {
      console.error('[AuthContext] Session validation error:', err);
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setToken(null);
      setIsLoading(false);
      return false;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }, [refreshDeveloperMode]);

  // Run server-side validation on app mount
  useEffect(() => {
    validateServerSession();
  }, [validateServerSession]);

  // Listen for forced session invalidation (e.g. 401 or DEVELOPER_MODE_ACTIVE from API)
  useEffect(() => {
    const handleForceLogout = (event: Event) => {
      const detail = (event as CustomEvent<{ developerMode?: boolean }>).detail;
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setToken(null);
      if (detail?.developerMode) {
        setIsDeveloperMode(true);
      }
    };
    window.addEventListener('gopis-home:force-logout', handleForceLogout);
    return () => window.removeEventListener('gopis-home:force-logout', handleForceLogout);
  }, []);

  /**
   * Password-Only Login
   * Identity resolution happens securely on the backend.
   */
  const login = async (
    role: UserRole,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role, password }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await response.text().catch(() => '');
        console.error('[AuthContext] Non-JSON login response:', response.status, text.slice(0, 200));
        return {
          success: false,
          error: `Authentication endpoint error (HTTP ${response.status}). Check serverless API deployment.`,
        };
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (data?.code === 'DEVELOPER_MODE_ACTIVE') {
          setIsDeveloperMode(true);
        }
        return {
          success: false,
          error: data.error || (role === 'owner' ? 'Incorrect owner password' : 'Incorrect professor password'),
        };
      }

      // Store cryptographically signed session token
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);

      return { success: true };
    } catch (err) {
      console.error('[AuthContext] Login error:', err);
      const detail = err instanceof Error ? err.message : 'Network error';
      return { success: false, error: `Authentication service unreachable (${detail}).` };
    }
  };

  /**
   * Logout Functionality
   * Calls server to blacklist token and clears local state.
   */
  const logout = async (): Promise<void> => {
    const currentToken = token || localStorage.getItem(TOKEN_KEY);
    if (currentToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        });
      } catch (err) {
        console.warn('[AuthContext] Server logout warning:', err);
      }
    }

    localStorage.removeItem(TOKEN_KEY);
    try {
      sessionStorage.clear();
    } catch {
      // Ignore storage errors
    }

    // Clear any non-static cached entries in the Service Worker on logout
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_USER_CACHES' });
    }

    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isLoading,
        isDeveloperMode,
        login,
        logout,
        validateServerSession,
        refreshDeveloperMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
