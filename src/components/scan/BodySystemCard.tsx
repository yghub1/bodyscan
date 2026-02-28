import type { BodySystemDefinition, ObservationStatus, SystemObservation, TrendSnapshot } from '../../types';
import ObservationField from './ObservationField';
import TrendBadge from '../trends/TrendBadge';

const STATUS_OPTIONS: { value: ObservationStatus; label: string; color: string }[] = [
  { value: 'good', label: 'Good', color: 'bg-good/15 text-green-700 border-good/30' },
  { value: 'concern', label: 'Concern', color: 'bg-concern/15 text-amber-700 border-concern/30' },
  { value: 'needs-attention', label: 'Needs Attention', color: 'bg-needs-attention/15 text-red-700 border-needs-attention/30' },
];

interface Props {
  system: BodySystemDefinition;
  observation: SystemObservation;
  onChange: (obs: SystemObservation) => void;
  trend?: TrendSnapshot['direction'];
}

export default function BodySystemCard({ system, observation, onChange, trend }: Props) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl">{system.icon}</span>
        <h3 className="font-semibold text-gray-900">{system.name}</h3>
        {trend && <TrendBadge direction={trend} compact />}
      </div>

      <ul className="mb-3 space-y-1">
        {system.questions.map((q, i) => (
          <li key={i} className="text-xs text-gray-500 leading-relaxed">
            {q}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() =>
              onChange({
                ...observation,
                status: observation.status === opt.value ? null : opt.value,
              })
            }
            className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
              observation.status === opt.value
                ? opt.color
                : 'bg-gray-50 text-gray-500 border-gray-200'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <ObservationField
        value={observation.notes}
        onChange={(notes) => onChange({ ...observation, notes })}
      />
    </div>
  );
}
