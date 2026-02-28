import { Link } from 'react-router-dom';
import type { Scan } from '../../types';
import { formatDate } from '../../utils/dates';

interface Props {
  scan: Scan;
}

export default function ScanSummaryCard({ scan }: Props) {
  const notedCount = scan.observations.filter((o) => o.notes.trim() || o.status).length;
  const concernCount = scan.observations.filter(
    (o) => o.status === 'concern' || o.status === 'needs-attention',
  ).length;

  return (
    <Link
      to={`/scan/${scan.id}`}
      className="block rounded-xl border border-gray-200 bg-white p-4 shadow-sm
        active:bg-gray-50 transition-colors"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium text-gray-900 text-sm">{formatDate(scan.createdAt)}</p>
          {scan.label && (
            <p className="text-xs text-gray-500 mt-0.5">{scan.label}</p>
          )}
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">{notedCount} noted</p>
          {concernCount > 0 && (
            <p className="text-xs text-amber-600 font-medium">{concernCount} flagged</p>
          )}
          {scan.actionPlan && (
            <p className="text-xs text-primary font-medium mt-0.5">
              Action Plan
              {(scan.actionPlan.progressLog?.length ?? 0) > 0 && (
                <span className="text-gray-400 font-normal">
                  {' · '}{scan.actionPlan.progressLog!.length} log{scan.actionPlan.progressLog!.length === 1 ? '' : 's'}
                </span>
              )}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
