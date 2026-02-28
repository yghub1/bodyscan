import { useState } from 'react';
import type { ProgressEntry } from '../../types';
import { timeAgo } from '../../utils/dates';

interface Props {
  entries: ProgressEntry[];
  onAdd: (text: string) => void;
  onDelete: (entryId: string) => void;
}

export default function ProgressLog({ entries, onAdd, onDelete }: Props) {
  const [text, setText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sorted = [...entries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  function handleAdd() {
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText('');
  }

  function handleDelete(entryId: string) {
    onDelete(entryId);
    setConfirmDeleteId(null);
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <h2 className="font-semibold text-gray-900 text-sm">Progress Log</h2>
        {entries.length > 0 && (
          <span className="text-xs bg-gray-100 text-gray-500 rounded-full px-2 py-0.5">
            {entries.length}
          </span>
        )}
      </div>

      <div className="mb-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="How's it going? Log your progress..."
          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm
            text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2
            focus:ring-primary/30 focus:border-primary resize-none"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!text.trim()}
          className="mt-2 w-full rounded-xl bg-primary py-2.5 text-center text-white text-sm
            font-semibold shadow-sm active:bg-primary-dark transition-colors
            disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Add Entry
        </button>
      </div>

      {sorted.length > 0 && (
        <div className="space-y-2">
          {sorted.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm"
            >
              <p className="text-sm text-gray-800 whitespace-pre-line mb-2">{entry.text}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">{timeAgo(entry.createdAt)}</span>
                {confirmDeleteId === entry.id ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="text-xs text-gray-400"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      className="text-xs text-red-600 font-medium"
                    >
                      Confirm
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(entry.id)}
                    className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                  >
                    &times;
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
