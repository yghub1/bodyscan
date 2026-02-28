import { useMemo } from 'react';
import { useScans } from './useScans';
import {
  computeTrends,
  detectWorseningConditions,
  detectRecurringPatterns,
  detectStaleFollowUps,
  compareScanPair,
} from '../utils/trends';
import type { ScanComparison, RecurringPattern, StaleFollowUp } from '../utils/trends';
import type { TrendSnapshot } from '../types';

interface UseTrendsReturn {
  trends: TrendSnapshot[];
  worsening: TrendSnapshot[];
  recurring: RecurringPattern[];
  staleFollowUps: StaleFollowUp[];
  comparison: ScanComparison[] | null;
  hasEnoughData: boolean;
}

export function useTrends(): UseTrendsReturn {
  const { scans } = useScans();

  return useMemo(() => {
    const trends = computeTrends(scans);
    const worsening = detectWorseningConditions(scans);
    const recurring = detectRecurringPatterns(scans);
    const staleFollowUps = detectStaleFollowUps(scans);

    // Compare the two most recent scans
    let comparison: ScanComparison[] | null = null;
    if (scans.length >= 2) {
      comparison = compareScanPair(scans[1], scans[0]);
    }

    return {
      trends,
      worsening,
      recurring,
      staleFollowUps,
      comparison,
      hasEnoughData: scans.length >= 2,
    };
  }, [scans]);
}
