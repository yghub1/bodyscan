import { useState } from 'react';
import type { Scan } from '../../types';
import { BODY_SYSTEMS } from '../../constants/bodySystems';
import { formatDate } from '../../utils/dates';

interface Props {
  scans: Scan[];
}

export default function SystemHistoryView({ scans }: Props) {
  const [selectedId, setSelectedId] = useState(BODY_SYSTEMS[0].id);
  const selected = BODY_SYSTEMS.find((s) => s.id === selectedId)!;

  // Get all observations for this system, oldest first
  const entries = [...scans]
    .reverse()
    .map((scan) => {
      const obs = scan.observations.find((o) => o.systemId === selectedId);
      return { scan, obs };
    })
    .filter(({ obs }) => obs && (obs.notes.trim() || obs.status));

  return (
    <div>
      <select
        value={selectedId}
        onChange={(e) => setSelectedId(e.target.value)}
        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm
          text-gray-800 mb-4 focus:border-primary focus:outline-none focus:ring-1
          focus:ring-primary/30"
      >
        {BODY_SYSTEMS.map((sys) => (
          <option key={sys.id} value={sys.id}>
            {sys.icon} {sys.name}
          </option>
        ))}
      </select>

      {entries.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">
          No observations recorded for {selected.name}.
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map(({ scan, obs }) => (
            <div
              key={scan.id}
              className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium text-gray-900">
                  {formatDate(scan.createdAt)}
                </p>
                {obs?.status && (
                  <span
                    className={`text-xs rounded-full px-2 py-0.5 font-medium ${
                      obs.status === 'good'
                        ? 'bg-green-50 text-green-700'
                        : obs.status === 'concern'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {obs.status === 'needs-attention' ? 'Needs Attention' : obs.status.charAt(0).toUpperCase() + obs.status.slice(1)}
                  </span>
                )}
              </div>
              {scan.label && (
                <p className="text-xs text-gray-400 mb-1">{scan.label}</p>
              )}
              {obs?.notes && (
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{obs.notes}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
