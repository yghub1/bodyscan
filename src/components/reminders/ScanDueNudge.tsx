import { Link } from 'react-router-dom';
import { daysSinceLastScan } from '../../utils/reminders';

interface ScanDueNudgeProps {
  lastScanDate: string;
}

export default function ScanDueNudge({ lastScanDate }: ScanDueNudgeProps) {
  const days = daysSinceLastScan(lastScanDate);

  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 mb-4">
      <p className="text-sm font-medium text-primary mb-1">
        It's been {days} day{days !== 1 ? 's' : ''} since your last scan
      </p>
      <p className="text-xs text-gray-500 mb-3">
        Regular check-ins help you track changes and catch issues early.
      </p>
      <Link
        to="/scan"
        className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white
          active:bg-primary-dark transition-colors"
      >
        Start New Scan
      </Link>
    </div>
  );
}
