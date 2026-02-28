import type { TrendSnapshot } from '../../types';

interface TrendBadgeProps {
  direction: TrendSnapshot['direction'];
  compact?: boolean;
}

const TREND_CONFIG = {
  improving: { label: 'Improving', arrow: '\u2191', className: 'text-green-600 bg-green-50' },
  stable: { label: 'Stable', arrow: '\u2192', className: 'text-gray-500 bg-gray-100' },
  worsening: { label: 'Worsening', arrow: '\u2193', className: 'text-red-600 bg-red-50' },
  new: { label: 'New', arrow: '\u2022', className: 'text-blue-600 bg-blue-50' },
  'insufficient-data': { label: '', arrow: '', className: '' },
};

export default function TrendBadge({ direction, compact = false }: TrendBadgeProps) {
  const config = TREND_CONFIG[direction];
  if (!config.label) return null;

  if (compact) {
    return (
      <span className={`inline-block text-xs font-medium ${config.className} rounded-full px-1.5 py-0.5`}>
        {config.arrow}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${config.className} rounded-full px-2 py-0.5`}>
      <span>{config.arrow}</span>
      <span>{config.label}</span>
    </span>
  );
}
