import { BODY_SYSTEMS } from '../../constants/bodySystems';
import { useTrends } from '../../hooks/useTrends';
import TrendBadge from './TrendBadge';

export default function TrendDashboard() {
  const { trends, worsening, recurring, staleFollowUps, hasEnoughData } = useTrends();

  if (!hasEnoughData) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center">
        <p className="text-sm text-gray-500">
          Complete at least 2 scans to see trends.
        </p>
      </div>
    );
  }

  // Filter to systems that have meaningful data
  const activeTrends = trends.filter((t) => t.direction !== 'insufficient-data');

  return (
    <div className="space-y-4">
      {/* Worsening alert */}
      {worsening.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <h3 className="text-sm font-semibold text-red-700 mb-2">
            Worsening ({worsening.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {worsening.map((t) => {
              const sys = BODY_SYSTEMS.find((s) => s.id === t.systemId);
              return (
                <span key={t.systemId} className="text-xs rounded-full bg-red-100 text-red-700 px-2.5 py-1">
                  {sys?.icon} {sys?.name}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* All system trends */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">System Trends</h3>
        <div className="space-y-2">
          {activeTrends.map((trend) => {
            const sys = BODY_SYSTEMS.find((s) => s.id === trend.systemId);
            if (!sys) return null;
            return (
              <div key={trend.systemId} className="flex items-center justify-between py-1.5">
                <span className="text-sm text-gray-700">
                  {sys.icon} {sys.name}
                </span>
                <TrendBadge direction={trend.direction} />
              </div>
            );
          })}
          {activeTrends.length === 0 && (
            <p className="text-sm text-gray-400">No trend data yet.</p>
          )}
        </div>
      </div>

      {/* Recurring patterns */}
      {recurring.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h3 className="text-sm font-semibold text-amber-700 mb-2">Recurring Patterns</h3>
          <div className="space-y-1.5">
            {recurring.map((p) => {
              const sys = BODY_SYSTEMS.find((s) => s.id === p.systemId);
              return (
                <div key={p.systemId} className="text-xs text-amber-700">
                  {sys?.icon} {sys?.name} — {p.pattern}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Stale follow-ups */}
      {staleFollowUps.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Follow Up Needed</h3>
          <p className="text-xs text-gray-500 mb-2">
            These systems were flagged previously but not tracked in recent scans.
          </p>
          <div className="space-y-1.5">
            {staleFollowUps.map((f) => {
              const sys = BODY_SYSTEMS.find((s) => s.id === f.systemId);
              return (
                <div key={f.systemId} className="text-xs text-gray-600">
                  {sys?.icon} {sys?.name} — last noted {f.daysSince} days ago
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
