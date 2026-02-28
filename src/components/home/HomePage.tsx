import { Link } from 'react-router-dom';
import { useScans } from '../../hooks/useScans';
import { useTrends } from '../../hooks/useTrends';
import { useReminders } from '../../hooks/useReminders';
import { BODY_SYSTEMS } from '../../constants/bodySystems';
import { formatDate, timeAgo } from '../../utils/dates';
import { isScanOverdue } from '../../utils/reminders';
import { getSettings } from '../../utils/settingsStorage';
import TrendBadge from '../trends/TrendBadge';
import ScanDueNudge from '../reminders/ScanDueNudge';
import ReminderBanner from '../reminders/ReminderBanner';

export default function HomePage() {
  const { scans } = useScans();
  const { trends, worsening, hasEnoughData } = useTrends();
  const { overdueReminders, upcomingReminders, dismiss, complete } = useReminders();
  const lastScan = scans[0] ?? null;
  const settings = getSettings();
  const scanOverdue = lastScan ? isScanOverdue(lastScan.createdAt, settings.scanIntervalDays) : false;
  const nonScanReminders = [...overdueReminders, ...upcomingReminders].filter((r) => r.type !== 'scan-due');

  const notedCount = lastScan
    ? lastScan.observations.filter((o) => o.notes.trim() || o.status).length
    : 0;

  const concerns = lastScan
    ? lastScan.observations.filter(
        (o) => o.status === 'concern' || o.status === 'needs-attention',
      )
    : [];

  return (
    <div className="py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">BodyScan</h1>
      <p className="text-sm text-gray-500 mb-6">Personal health check-in tracker</p>

      {scanOverdue && lastScan && (
        <ScanDueNudge lastScanDate={lastScan.createdAt} />
      )}

      {nonScanReminders.length > 0 && (
        <ReminderBanner reminders={nonScanReminders} onDismiss={dismiss} onComplete={complete} />
      )}

      {lastScan ? (
        <div className="space-y-4 mb-8">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-gray-900">Last Scan</h2>
              <span className="text-xs text-gray-400">{timeAgo(lastScan.createdAt)}</span>
            </div>
            <p className="text-sm text-gray-600 mb-1">
              {formatDate(lastScan.createdAt)}
              {lastScan.label && (
                <span className="text-gray-400"> &middot; {lastScan.label}</span>
              )}
            </p>
            <p className="text-sm text-gray-500">
              {notedCount} of {BODY_SYSTEMS.length} systems recorded
            </p>

            {concerns.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-xs font-medium text-amber-600 mb-1">
                  Flagged ({concerns.length})
                </p>
                <div className="flex flex-wrap gap-1">
                  {concerns.map((obs) => {
                    const sys = BODY_SYSTEMS.find((s) => s.id === obs.systemId);
                    return (
                      <span
                        key={obs.systemId}
                        className={`text-xs rounded-full px-2 py-0.5 ${
                          obs.status === 'needs-attention'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {sys?.icon} {sys?.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <Link
              to={`/scan/${lastScan.id}`}
              className="block mt-3 text-sm text-primary font-medium"
            >
              View / Edit &rarr;
            </Link>
          </div>

          {lastScan.actionPlan ? (
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-gray-900">Action Plan</h2>
                <span className="text-xs text-gray-400">
                  {timeAgo(lastScan.actionPlan.addedAt)}
                </span>
              </div>
              <p className="text-sm text-gray-500 line-clamp-3 whitespace-pre-line mb-2">
                {lastScan.actionPlan.markdown.slice(0, 200)}
              </p>
              {(lastScan.actionPlan.progressLog?.length ?? 0) > 0 && (
                <p className="text-xs text-gray-500 mb-2">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mr-1.5 align-middle" />
                  {lastScan.actionPlan.progressLog!.length} log{' '}
                  {lastScan.actionPlan.progressLog!.length === 1 ? 'entry' : 'entries'}
                  {' · last '}
                  {timeAgo(
                    [...lastScan.actionPlan.progressLog!].sort(
                      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
                    )[0].createdAt,
                  )}
                </p>
              )}
              <Link
                to={`/plan/${lastScan.id}`}
                className="text-sm text-primary font-medium"
              >
                View Full Plan &rarr;
              </Link>
            </div>
          ) : (
            <Link
              to={`/plan/${lastScan.id}`}
              className="block rounded-xl border border-dashed border-gray-300 bg-white p-3
                text-center text-sm text-gray-400 active:bg-gray-50 transition-colors"
            >
              + Add action plan
            </Link>
          )}

          {hasEnoughData && (
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-gray-900">Trends</h2>
                <Link to="/history" className="text-xs text-primary font-medium">
                  View all
                </Link>
              </div>
              {worsening.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {worsening.map((t) => {
                    const sys = BODY_SYSTEMS.find((s) => s.id === t.systemId);
                    return (
                      <span key={t.systemId} className="text-xs rounded-full bg-red-50 text-red-700 px-2 py-0.5">
                        {sys?.icon} {sys?.name}
                      </span>
                    );
                  })}
                </div>
              )}
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {trends
                  .filter((t) => t.direction !== 'insufficient-data')
                  .slice(0, 6)
                  .map((t) => {
                    const sys = BODY_SYSTEMS.find((s) => s.id === t.systemId);
                    return (
                      <span key={t.systemId} className="inline-flex items-center gap-1 text-xs text-gray-600">
                        {sys?.icon} <TrendBadge direction={t.direction} compact />
                      </span>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center mb-8">
          <p className="text-3xl mb-2">{'\uD83C\uDF3F'}</p>
          <p className="text-gray-600 font-medium mb-1">Welcome to BodyScan</p>
          <p className="text-sm text-gray-400">
            Start your first body scan to begin tracking your health observations.
          </p>
        </div>
      )}

      <Link
        to="/scan"
        className="block w-full rounded-xl bg-primary py-3.5 text-center text-white
          font-semibold text-sm shadow-lg shadow-primary/25 active:bg-primary-dark transition-colors"
      >
        Start New Scan
      </Link>

      {scans.length > 1 && (
        <Link
          to="/history"
          className="block mt-3 text-center text-sm text-gray-500 underline"
        >
          View all {scans.length} scans
        </Link>
      )}
    </div>
  );
}
