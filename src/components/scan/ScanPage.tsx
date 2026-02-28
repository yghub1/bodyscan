import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BODY_SYSTEMS } from '../../constants/bodySystems';
import type { Scan, SystemObservation } from '../../types';
import { useScans } from '../../hooks/useScans';
import { useTrends } from '../../hooks/useTrends';
import { saveDraft, loadDraft, clearDraft } from '../../utils/storage';
import BodySystemCard from './BodySystemCard';

function createEmptyObservations(): SystemObservation[] {
  return BODY_SYSTEMS.map((s) => ({ systemId: s.id, notes: '', status: null }));
}

export default function ScanPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { save, getById } = useScans();
  const { trends } = useTrends();
  const isEditing = !!id;

  const [label, setLabel] = useState('');
  const [observations, setObservations] = useState<SystemObservation[]>(createEmptyObservations);
  const [scanId] = useState(() => id ?? crypto.randomUUID());
  const [createdAt] = useState(() => new Date().toISOString());
  const [loaded, setLoaded] = useState(false);
  const draftTimer = useRef<ReturnType<typeof setInterval>>(null);

  // Load existing scan or draft
  useEffect(() => {
    if (isEditing) {
      const existing = getById(id);
      if (existing) {
        setLabel(existing.label ?? '');
        setObservations(existing.observations);
      }
    } else {
      const draft = loadDraft();
      if (draft && draft.observations) {
        setLabel(draft.label ?? '');
        setObservations(draft.observations as SystemObservation[]);
      }
    }
    setLoaded(true);
  }, [id, isEditing, getById]);

  // Auto-save draft every 30s for new scans
  const getCurrentState = useCallback(() => ({ label, observations }), [label, observations]);

  useEffect(() => {
    if (isEditing || !loaded) return;
    draftTimer.current = setInterval(() => {
      const state = getCurrentState();
      saveDraft({
        id: scanId,
        label: state.label,
        observations: state.observations,
        createdAt,
      });
    }, 30000);
    return () => {
      if (draftTimer.current) clearInterval(draftTimer.current);
    };
  }, [isEditing, loaded, scanId, createdAt, getCurrentState]);

  const updateObservation = useCallback((idx: number, obs: SystemObservation) => {
    setObservations((prev) => {
      const next = [...prev];
      next[idx] = obs;
      return next;
    });
  }, []);

  const handleSave = () => {
    const scan: Scan = {
      id: scanId,
      createdAt: isEditing ? getById(id!)?.createdAt ?? createdAt : createdAt,
      updatedAt: new Date().toISOString(),
      label: label.trim() || undefined,
      observations,
    };
    save(scan);
    clearDraft();
    navigate(`/plan/${scanId}`);
  };

  const notedCount = observations.filter((o) => o.notes.trim() || o.status).length;

  return (
    <div className="py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900">
          {isEditing ? 'Edit Scan' : 'New Body Scan'}
        </h1>
        <span className="text-sm text-gray-500">
          {notedCount}/{BODY_SYSTEMS.length} noted
        </span>
      </div>

      <input
        type="text"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="Scan label (e.g. February Check-in)"
        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm mb-4
          placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-1
          focus:ring-primary/30"
      />

      <div className="space-y-4">
        {BODY_SYSTEMS.map((system, idx) => {
          const trend = trends.find((t) => t.systemId === system.id);
          return (
            <BodySystemCard
              key={system.id}
              system={system}
              observation={observations[idx]}
              onChange={(obs) => updateObservation(idx, obs)}
              trend={trend?.direction}
            />
          );
        })}
      </div>

      <div className="sticky bottom-16 pt-4 pb-2">
        <button
          onClick={handleSave}
          className="w-full rounded-xl bg-primary py-3 text-white font-semibold text-sm
            shadow-lg shadow-primary/25 active:bg-primary-dark transition-colors"
        >
          {isEditing ? 'Update Scan' : 'Save Scan'}
        </button>
      </div>
    </div>
  );
}
