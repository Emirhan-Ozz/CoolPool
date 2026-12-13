import { getLocales } from 'expo-localization';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { useRepositories } from '@/db/DatabaseProvider';

import { parseSettings, type Settings } from './settings';

type SettingsContextValue = {
  settings: Settings;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => Promise<void>;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export const getDeviceLanguage = () => (getLocales()[0]?.languageCode === 'tr' ? 'tr' : 'en');

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { settings: repository } = useRepositories();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    repository.getAll().then(
      (stored) => setSettings(parseSettings(stored, getDeviceLanguage())),
      (reason: unknown) => setError(reason ?? new Error('Settings could not be loaded')),
    );
  }, [repository]);

  const updateSetting = useCallback<SettingsContextValue['updateSetting']>(
    async (key, value) => {
      setSettings((current) => current && { ...current, [key]: value });
      await repository.set(key, String(value));
    },
    [repository],
  );

  const contextValue = useMemo(
    () => settings && { settings, updateSetting },
    [settings, updateSetting],
  );

  if (error) throw error;
  if (!contextValue) return null;
  return <SettingsContext value={contextValue}>{children}</SettingsContext>;
}

export function useSettings() {
  const context = use(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside SettingsProvider');
  return context;
}
