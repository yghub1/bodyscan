import { useCallback, useState } from 'react';
import {
  getApiKey,
  setApiKey as storeApiKey,
  clearApiKey as removeApiKey,
  getMaskedKey,
} from '../utils/apiKeyStorage';
import { testApiKey } from '../utils/ai';

export function useApiKey() {
  const [, rerender] = useState(0);

  const hasKey = !!getApiKey();
  const maskedKey = getMaskedKey();

  const setKey = useCallback((key: string) => {
    storeApiKey(key);
    rerender((n) => n + 1);
  }, []);

  const clearKey = useCallback(() => {
    removeApiKey();
    rerender((n) => n + 1);
  }, []);

  const testKey = useCallback(async (): Promise<boolean> => {
    const key = getApiKey();
    if (!key) return false;
    return testApiKey(key);
  }, []);

  return { hasKey, maskedKey, setKey, clearKey, testKey };
}
