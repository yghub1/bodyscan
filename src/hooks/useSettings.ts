import { useCallback, useState } from 'react';
import { getSettings, saveSettings as persistSettings } from '../utils/settingsStorage';
import type { AppSettings } from '../types';

export function useSettings() {
  const [, rerender] = useState(0);

  const settings = getSettings();

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    persistSettings(partial);
    rerender((n) => n + 1);
  }, []);

  return { settings, updateSettings };
}
