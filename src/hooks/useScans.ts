import { useCallback, useSyncExternalStore } from 'react';
import type { Scan } from '../types';
import {
  loadScans,
  saveScan,
  deleteScan as deleteFromStorage,
  saveActionPlan as saveActionPlanToStorage,
  deleteActionPlan as deleteActionPlanFromStorage,
  addProgressEntry as addProgressEntryToStorage,
  deleteProgressEntry as deleteProgressEntryFromStorage,
} from '../utils/storage';

// Simple external store so all components see the same scan list
let listeners: Array<() => void> = [];
let cachedScans: Scan[] | null = null;

function getSnapshot(): Scan[] {
  if (cachedScans === null) {
    cachedScans = loadScans();
  }
  return cachedScans;
}

function subscribe(listener: () => void): () => void {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

function notify() {
  cachedScans = loadScans();
  listeners.forEach((l) => l());
}

export function useScans() {
  const scans = useSyncExternalStore(subscribe, getSnapshot);

  const save = useCallback((scan: Scan) => {
    saveScan(scan);
    notify();
  }, []);

  const remove = useCallback((id: string) => {
    deleteFromStorage(id);
    notify();
  }, []);

  const getById = useCallback(
    (id: string) => scans.find((s) => s.id === id) ?? null,
    [scans],
  );

  const saveActionPlan = useCallback((scanId: string, markdown: string) => {
    saveActionPlanToStorage(scanId, markdown);
    notify();
  }, []);

  const removeActionPlan = useCallback((scanId: string) => {
    deleteActionPlanFromStorage(scanId);
    notify();
  }, []);

  const addProgressEntry = useCallback((scanId: string, text: string) => {
    addProgressEntryToStorage(scanId, text);
    notify();
  }, []);

  const deleteProgressEntry = useCallback((scanId: string, entryId: string) => {
    deleteProgressEntryFromStorage(scanId, entryId);
    notify();
  }, []);

  const sorted = [...scans].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return { scans: sorted, save, remove, getById, saveActionPlan, removeActionPlan, addProgressEntry, deleteProgressEntry, refresh: notify };
}
