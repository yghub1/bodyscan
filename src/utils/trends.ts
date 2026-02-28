import { BODY_SYSTEMS } from '../constants/bodySystems';
import type { ObservationStatus, Scan, TrendSnapshot } from '../types';

const STATUS_SEVERITY: Record<string, number> = {
  'good': 0,
  'null': 1,
  'concern': 2,
  'needs-attention': 3,
};

function severity(status: ObservationStatus | null | undefined): number {
  if (!status) return STATUS_SEVERITY['null'];
  return STATUS_SEVERITY[status] ?? STATUS_SEVERITY['null'];
}

export function computeTrends(scans: Scan[]): TrendSnapshot[] {
  if (scans.length === 0) return [];

  // Sort oldest first for chronological comparison
  const sorted = [...scans].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  return BODY_SYSTEMS.map((system) => {
    const statusHistory = sorted.map((scan) => {
      const obs = scan.observations.find((o) => o.systemId === system.id);
      return {
        scanId: scan.id,
        scanDate: scan.createdAt,
        status: obs?.status ?? null,
        hasNotes: !!(obs?.notes?.trim()),
      };
    });

    // Filter to entries that have meaningful data (notes or status set)
    const meaningful = statusHistory.filter((h) => h.hasNotes || h.status);

    let direction: TrendSnapshot['direction'];
    if (meaningful.length === 0) {
      direction = 'insufficient-data';
    } else if (meaningful.length === 1) {
      direction = 'new';
    } else {
      // Compare last two meaningful entries
      const recent = meaningful[meaningful.length - 1];
      const previous = meaningful[meaningful.length - 2];
      const recentSev = severity(recent.status);
      const previousSev = severity(previous.status);

      if (recentSev < previousSev) {
        direction = 'improving';
      } else if (recentSev > previousSev) {
        direction = 'worsening';
      } else {
        direction = 'stable';
      }
    }

    return { systemId: system.id, statusHistory, direction };
  });
}

export function detectWorseningConditions(scans: Scan[]): TrendSnapshot[] {
  return computeTrends(scans).filter((t) => t.direction === 'worsening');
}

export interface RecurringPattern {
  systemId: string;
  pattern: string;
  occurrences: number;
}

export function detectRecurringPatterns(scans: Scan[]): RecurringPattern[] {
  const patterns: RecurringPattern[] = [];

  for (const system of BODY_SYSTEMS) {
    let concernCount = 0;
    for (const scan of scans) {
      const obs = scan.observations.find((o) => o.systemId === system.id);
      if (obs?.status === 'concern' || obs?.status === 'needs-attention') {
        concernCount++;
      }
    }
    if (concernCount >= 2) {
      patterns.push({
        systemId: system.id,
        pattern: `Flagged in ${concernCount} of ${scans.length} scans`,
        occurrences: concernCount,
      });
    }
  }

  return patterns.sort((a, b) => b.occurrences - a.occurrences);
}

export interface StaleFollowUp {
  systemId: string;
  lastMentionedDate: string;
  lastStatus: ObservationStatus;
  daysSince: number;
}

export function detectStaleFollowUps(scans: Scan[], thresholdDays: number = 60): StaleFollowUp[] {
  if (scans.length < 2) return [];

  const sorted = [...scans].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const latest = sorted[0];
  const now = new Date();
  const stale: StaleFollowUp[] = [];

  for (const system of BODY_SYSTEMS) {
    // Check if this system had a concern in earlier scans but not the latest
    const latestObs = latest.observations.find((o) => o.systemId === system.id);
    const latestHasData = latestObs?.notes?.trim() || latestObs?.status;

    if (latestHasData) continue; // Still being tracked

    // Look for last time it was flagged
    for (const scan of sorted.slice(1)) {
      const obs = scan.observations.find((o) => o.systemId === system.id);
      if (obs?.status === 'concern' || obs?.status === 'needs-attention') {
        const daysSince = Math.floor(
          (now.getTime() - new Date(scan.createdAt).getTime()) / (1000 * 60 * 60 * 24),
        );
        if (daysSince >= thresholdDays) {
          stale.push({
            systemId: system.id,
            lastMentionedDate: scan.createdAt,
            lastStatus: obs.status,
            daysSince,
          });
        }
        break;
      }
    }
  }

  return stale;
}

export interface ScanComparison {
  systemId: string;
  change: 'improved' | 'worsened' | 'unchanged' | 'new-concern' | 'resolved';
  olderStatus: ObservationStatus | null;
  newerStatus: ObservationStatus | null;
}

export function compareScanPair(older: Scan, newer: Scan): ScanComparison[] {
  return BODY_SYSTEMS.map((system) => {
    const olderObs = older.observations.find((o) => o.systemId === system.id);
    const newerObs = newer.observations.find((o) => o.systemId === system.id);
    const olderStatus = olderObs?.status ?? null;
    const newerStatus = newerObs?.status ?? null;
    const olderSev = severity(olderStatus);
    const newerSev = severity(newerStatus);

    let change: ScanComparison['change'];
    if (olderSev === 0 && newerSev > 1) {
      change = 'new-concern';
    } else if (olderSev > 1 && newerSev <= 1) {
      change = 'resolved';
    } else if (newerSev < olderSev) {
      change = 'improved';
    } else if (newerSev > olderSev) {
      change = 'worsened';
    } else {
      change = 'unchanged';
    }

    return { systemId: system.id, change, olderStatus, newerStatus };
  });
}
