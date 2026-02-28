import type { AppSettings } from '../types';

const SETTINGS_KEY = 'bodyscan-settings';

const DEFAULTS: AppSettings = {
  scanIntervalDays: 30,
  remindersEnabled: true,
};

export function getSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULTS, ...JSON.parse(raw) };
    }
  } catch {
    // corrupted, use defaults
  }
  return { ...DEFAULTS };
}

export function saveSettings(partial: Partial<AppSettings>): void {
  const current = getSettings();
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...current, ...partial }));
}
