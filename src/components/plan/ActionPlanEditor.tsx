import { useState } from 'react';
import MarkdownView from '../shared/MarkdownView';

interface Props {
  initial?: string;
  onSave: (markdown: string) => void;
  onCancel?: () => void;
}

export default function ActionPlanEditor({ initial = '', onSave, onCancel }: Props) {
  const [text, setText] = useState(initial);
  const [preview, setPreview] = useState(false);

  const canSave = text.trim().length > 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPreview(false)}
          className={`text-xs font-medium px-2.5 py-1 rounded-md transition-colors ${
            !preview ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => setPreview(true)}
          className={`text-xs font-medium px-2.5 py-1 rounded-md transition-colors ${
            preview ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Preview
        </button>
      </div>

      {preview ? (
        <div className="rounded-xl border border-gray-200 bg-white p-4 min-h-[200px]">
          {text.trim() ? (
            <MarkdownView markdown={text} />
          ) : (
            <p className="text-sm text-gray-400 italic">Nothing to preview</p>
          )}
        </div>
      ) : (
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your action plan markdown here..."
          className="w-full rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-700
            placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30
            focus:border-primary resize-y min-h-[200px]"
          rows={12}
          autoFocus
        />
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onSave(text.trim())}
          disabled={!canSave}
          className="flex-1 rounded-xl bg-primary py-2.5 text-center text-white text-sm
            font-semibold shadow-sm active:bg-primary-dark transition-colors
            disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Save Action Plan
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm
              text-gray-600 font-medium active:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
