import MarkdownView from '../shared/MarkdownView';

interface AiStreamingViewProps {
  text: string;
  isStreaming: boolean;
  error: string | null;
  onAbort: () => void;
  onUseAsPlan: () => void;
  onDiscard: () => void;
}

export default function AiStreamingView({
  text,
  isStreaming,
  error,
  onAbort,
  onUseAsPlan,
  onDiscard,
}: AiStreamingViewProps) {
  return (
    <div>
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700 mb-4">
          {error}
        </div>
      )}

      {text && (
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm mb-4">
          <MarkdownView markdown={text} />
          {isStreaming && (
            <span className="inline-block w-1.5 h-4 bg-primary/60 animate-pulse ml-0.5 align-text-bottom" />
          )}
        </div>
      )}

      {isStreaming ? (
        <button
          type="button"
          onClick={onAbort}
          className="w-full rounded-xl border border-gray-300 bg-white py-2.5 text-center
            text-sm font-medium text-gray-700 active:bg-gray-50 transition-colors"
        >
          Stop Generating
        </button>
      ) : text && !error ? (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onUseAsPlan}
            className="flex-1 rounded-xl bg-primary py-2.5 text-center text-white text-sm
              font-semibold active:bg-primary-dark transition-colors"
          >
            Use as Action Plan
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm
              font-medium text-gray-600 active:bg-gray-50 transition-colors"
          >
            Discard
          </button>
        </div>
      ) : null}
    </div>
  );
}
