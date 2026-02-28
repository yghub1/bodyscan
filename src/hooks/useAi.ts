import { useCallback, useRef, useState } from 'react';
import { getApiKey } from '../utils/apiKeyStorage';
import { buildScanAnalysisPrompt, streamAnalysis } from '../utils/ai';
import type { Scan } from '../types';

interface UseAiReturn {
  isAnalyzing: boolean;
  streamedText: string;
  error: string | null;
  analyzeScan: (scan: Scan, previousScans: Scan[]) => Promise<string>;
  abort: () => void;
  reset: () => void;
}

export function useAi(): UseAiReturn {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const abort = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsAnalyzing(false);
  }, []);

  const reset = useCallback(() => {
    abort();
    setStreamedText('');
    setError(null);
  }, [abort]);

  const analyzeScan = useCallback(async (scan: Scan, previousScans: Scan[]): Promise<string> => {
    const apiKey = getApiKey();
    if (!apiKey) {
      setError('No API key configured. Add one in Settings.');
      throw new Error('No API key');
    }

    abort();
    setIsAnalyzing(true);
    setStreamedText('');
    setError(null);

    const controller = new AbortController();
    abortRef.current = controller;

    let fullText = '';
    try {
      const prompt = buildScanAnalysisPrompt(scan, previousScans);
      for await (const chunk of streamAnalysis(apiKey, prompt, controller.signal)) {
        fullText += chunk;
        setStreamedText(fullText);
      }
      setIsAnalyzing(false);
      return fullText;
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setIsAnalyzing(false);
        return fullText;
      }
      const message = err instanceof Error ? err.message : 'Analysis failed';
      setError(message);
      setIsAnalyzing(false);
      throw err;
    }
  }, [abort]);

  return { isAnalyzing, streamedText, error, analyzeScan, abort, reset };
}
