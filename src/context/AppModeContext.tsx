import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, AppModeSettings } from '../services/api';
import { useAuth } from './AuthContext';

interface AppModeContextType {
  settings: AppModeSettings;
  isLoading: boolean;
  error: string | null;
  refreshSettings: () => Promise<void>;
  updateSettings: (payload: {
    development_mode: boolean;
    maintenance_mode: boolean;
    announcement_message: string;
  }) => Promise<AppModeSettings>;
}

const DEFAULT_SETTINGS: AppModeSettings = {
  development_mode: false,
  maintenance_mode: false,
  announcement_message: '',
  updated_at: '',
  updated_by: null,
};

const AppModeContext = createContext<AppModeContextType | undefined>(undefined);

export const AppModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [settings, setSettings] = useState<AppModeSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refreshSettings = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setSettings(DEFAULT_SETTINGS);
      setError(null);
      return;
    }

    setIsLoading(true);
    try {
      const data = await api.getAppSettings();
      setSettings(data);
      setError(null);
    } catch (err: any) {
      setError(err?.message || 'Unable to load application mode settings.');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  // Refresh mode status when PWA / browser returns online, regains focus, or becomes visible
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleOnline = () => {
      refreshSettings();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshSettings();
      }
    };

    const handleFocus = () => {
      refreshSettings();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isAuthenticated, refreshSettings]);

  const updateSettings = useCallback(
    async (payload: {
      development_mode: boolean;
      maintenance_mode: boolean;
      announcement_message: string;
    }): Promise<AppModeSettings> => {
      const result = await api.updateAppSettings(payload);
      setSettings(result.settings);
      setError(null);
      return result.settings;
    },
    []
  );

  return (
    <AppModeContext.Provider
      value={{
        settings,
        isLoading,
        error,
        refreshSettings,
        updateSettings,
      }}
    >
      {children}
    </AppModeContext.Provider>
  );
};

export const useAppMode = (): AppModeContextType => {
  const ctx = useContext(AppModeContext);
  if (!ctx) {
    throw new Error('useAppMode must be used within an AppModeProvider');
  }
  return ctx;
};
