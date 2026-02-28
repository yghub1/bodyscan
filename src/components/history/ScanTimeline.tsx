import type { Scan } from '../../types';
import { formatMonthYear, getMonthYearKey } from '../../utils/dates';
import ScanSummaryCard from './ScanSummaryCard';

interface Props {
  scans: Scan[];
}

export default function ScanTimeline({ scans }: Props) {
  if (scans.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400 text-sm">
        No scans yet. Start your first body scan!
      </div>
    );
  }

  // Group scans by month
  const groups: Map<string, Scan[]> = new Map();
  for (const scan of scans) {
    const key = getMonthYearKey(scan.createdAt);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(scan);
  }

  return (
    <div className="space-y-6">
      {Array.from(groups.entries()).map(([key, monthScans]) => (
        <div key={key}>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            {formatMonthYear(monthScans[0].createdAt)}
          </h3>
          <div className="space-y-2">
            {monthScans.map((scan) => (
              <ScanSummaryCard key={scan.id} scan={scan} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
