import type { AiInsight } from '../../types';
import { timeAgo } from '../../utils/dates';
import MarkdownView from '../shared/MarkdownView';

interface AiInsightCardProps {
  insight: AiInsight;
  onUseAsPlan?: () => void;
  onDelete?: () => void;
}

export default function AiInsightCard({ insight, onUseAsPlan, onDelete }: AiInsightCardProps) {
  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-primary">AI Analysis</h3>
        <span className="text-xs text-gray-400">{timeAgo(insight.generatedAt)}</span>
      </div>
      <div className="rounded-lg bg-white p-3 border border-gray-100 mb-3">
        <MarkdownView markdown={insight.markdown} />
      </div>
      <div className="flex gap-2">
        {onUseAsPlan && (
          <button
            type="button"
            onClick={onUseAsPlan}
            className="flex-1 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-white
              active:bg-primary-dark transition-colors"
          >
            Use as Action Plan
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium
              text-gray-500 active:bg-gray-50 transition-colors"
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
