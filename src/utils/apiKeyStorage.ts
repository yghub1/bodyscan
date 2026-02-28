const API_KEY_STORAGE = 'bodyscan-api-key';

export function getApiKey(): string | null {
  try {
    return localStorage.getItem(API_KEY_STORAGE);
  } catch {
    return null;
  }
}

export function setApiKey(key: string): void {
  localStorage.setItem(API_KEY_STORAGE, key);
}

export function clearApiKey(): void {
  localStorage.removeItem(API_KEY_STORAGE);
}

export function isApiKeySet(): boolean {
  return !!getApiKey();
}

export function getMaskedKey(): string | null {
  const key = getApiKey();
  if (!key || key.length < 8) return null;
  return '...' + key.slice(-4);
}
