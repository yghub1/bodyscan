import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useScans } from '../../hooks/useScans';
import { useAi } from '../../hooks/useAi';
import { isApiKeySet } from '../../utils/apiKeyStorage';
import { saveInsight, getInsightsForScan, deleteInsight } from '../../utils/storage';
import { formatDate } from '../../utils/dates';
import type { AiInsight } from '../../types';
import MarkdownView from '../shared/MarkdownView';
import ActionPlanEditor from './ActionPlanEditor';
import ProgressLog from './ProgressLog';
import GenerateButton from '../ai/GenerateButton';
import AiStreamingView from '../ai/AiStreamingView';
import AiInsightCard from '../ai/AiInsightCard';
import ApiKeySetup from '../ai/ApiKeySetup';

export default function ActionPlanPage() {
  const { scanId } = useParams<{ scanId: string }>();
  const navigate = useNavigate();
  const { scans, getById, saveActionPlan, removeActionPlan, addProgressEntry, deleteProgressEntry } = useScans();
  const { isAnalyzing, streamedText, error, analyzeScan, abort, reset } = useAi();
  const scan = scanId ? getById(scanId) : null;
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showManualEditor, setShowManualEditor] = useState(false);
  const [showAiStream, setShowAiStream] = useState(false);
  const [, rerender] = useState(0);

  if (!scan) {
    return (
      <div className="py-6 text-center">
        <p className="text-gray-500 text-sm mb-3">Scan not found</p>
        <Link to="/" className="text-sm text-primary font-medium">
          Go home
        </Link>
      </div>
    );
  }

  const plan = scan.actionPlan;
  const insights = getInsightsForScan(scan.id);
  const hasApiKey = isApiKeySet();

  function handleSave(markdown: string) {
    saveActionPlan(scan!.id, markdown);
    setEditing(false);
    setShowManualEditor(false);
  }

  function handleDelete() {
    removeActionPlan(scan!.id);
    setConfirmDelete(false);
  }

  async function handleGenerate() {
    setShowAiStream(true);
    const previousScans = scans.filter((s) => s.id !== scan!.id);
    try {
      const result = await analyzeScan(scan!, previousScans);
      // Save as insight
      const insight: AiInsight = {
        id: crypto.randomUUID(),
        scanId: scan!.id,
        generatedAt: new Date().toISOString(),
        type: 'scan-analysis',
        markdown: result,
        inputScanIds: [scan!.id, ...previousScans.slice(0, 3).map((s) => s.id)],
      };
      saveInsight(insight);
      rerender((n) => n + 1);
    } catch {
      // error is shown in AiStreamingView
    }
  }

  function handleUseAsPlan(markdown: string) {
    saveActionPlan(scan!.id, markdown);
    setShowAiStream(false);
    reset();
  }

  function handleDeleteInsight(id: string) {
    deleteInsight(id);
    rerender((n) => n + 1);
  }

  // No plan exists yet — show creation options
  if (!plan && !editing) {
    return (
      <div className="py-6">
        <div className="flex items-center gap-2 mb-1">
          <button
            onClick={() => navigate(-1)}
            className="text-gray-400 hover:text-gray-600 text-sm"
          >
            &larr;
          </button>
          <h1 className="text-lg font-bold text-gray-900">Action Plan</h1>
        </div>
        <p className="text-xs text-gray-500 mb-5">
          {formatDate(scan.createdAt)}
          {scan.label && <span className="text-gray-400"> &middot; {scan.label}</span>}
        </p>

        {showAiStream ? (
          <AiStreamingView
            text={streamedText}
            isStreaming={isAnalyzing}
            error={error}
            onAbort={abort}
            onUseAsPlan={() => handleUseAsPlan(streamedText)}
            onDiscard={() => { setShowAiStream(false); reset(); }}
          />
        ) : showManualEditor ? (
          <ActionPlanEditor
            onSave={handleSave}
            onCancel={() => setShowManualEditor(false)}
          />
        ) : (
          <div className="space-y-3">
            {hasApiKey ? (
              <GenerateButton onClick={handleGenerate} loading={isAnalyzing} />
            ) : (
              <ApiKeySetup />
            )}

            <button
              type="button"
              onClick={() => setShowManualEditor(true)}
              className="w-full rounded-xl border border-gray-200 bg-white py-3 text-center
                text-sm font-medium text-gray-600 active:bg-gray-50 transition-colors"
            >
              Write Manually
            </button>
          </div>
        )}

        {/* Show saved insights */}
        {insights.length > 0 && !showAiStream && (
          <div className="mt-6 space-y-3">
            <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              Previous AI Analyses
            </h3>
            {insights.map((insight) => (
              <AiInsightCard
                key={insight.id}
                insight={insight}
                onUseAsPlan={() => handleUseAsPlan(insight.markdown)}
                onDelete={() => handleDeleteInsight(insight.id)}
              />
            ))}
          </div>
        )}

        <Link
          to={`/scan/${scan.id}`}
          className="block mt-4 text-center text-sm text-gray-500 underline"
        >
          View scan details
        </Link>
      </div>
    );
  }

  // Plan exists or editing
  return (
    <div className="py-6">
      <div className="flex items-center gap-2 mb-1">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-gray-600 text-sm"
        >
          &larr;
        </button>
        <h1 className="text-lg font-bold text-gray-900">Action Plan</h1>
      </div>
      <p className="text-xs text-gray-500 mb-5">
        {formatDate(scan.createdAt)}
        {scan.label && <span className="text-gray-400"> &middot; {scan.label}</span>}
      </p>

      {editing ? (
        <ActionPlanEditor
          initial={plan?.markdown}
          onSave={handleSave}
          onCancel={plan ? () => setEditing(false) : undefined}
        />
      ) : (
        <div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm mb-4">
            <MarkdownView markdown={plan!.markdown} />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex-1 rounded-xl border border-gray-200 bg-white py-2.5 text-center
                text-sm font-medium text-gray-700 active:bg-gray-50 transition-colors"
            >
              Edit Plan
            </button>
            {confirmDelete ? (
              <button
                type="button"
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-center text-white text-sm
                  font-semibold active:bg-red-700 transition-colors"
              >
                Confirm Delete
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm
                  text-red-600 font-medium active:bg-red-50 transition-colors"
              >
                Delete
              </button>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <ProgressLog
              entries={plan!.progressLog ?? []}
              onAdd={(text) => addProgressEntry(scan!.id, text)}
              onDelete={(entryId) => deleteProgressEntry(scan!.id, entryId)}
            />
          </div>
        </div>
      )}

      <Link
        to={`/scan/${scan.id}`}
        className="block mt-4 text-center text-sm text-gray-500 underline"
      >
        View scan details
      </Link>
    </div>
  );
}
