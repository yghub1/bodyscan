import type { ActionPlan, AiInsight, BodyScanData, ProgressEntry, Reminder, Scan } from '../types';

const STORAGE_KEY = 'bodyscan-data';
const DRAFT_KEY = 'bodyscan-draft';

function migrateV1toV2(data: BodyScanData): BodyScanData {
  if (data.version === 1) {
    return { ...data, version: 2, insights: [], reminders: [] };
  }
  return data;
}

function getStorageData(): BodyScanData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.version === 1 || parsed.version === 2) && Array.isArray(parsed.scans)) {
        return migrateV1toV2(parsed);
      }
    }
  } catch {
    // corrupted data, start fresh
  }
  return { version: 2, scans: [], insights: [], reminders: [] };
}

function setStorageData(data: BodyScanData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function loadScans(): Scan[] {
  return getStorageData().scans;
}

export function saveScan(scan: Scan): void {
  const data = getStorageData();
  const idx = data.scans.findIndex((s) => s.id === scan.id);
  if (idx >= 0) {
    data.scans[idx] = scan;
  } else {
    data.scans.push(scan);
  }
  setStorageData(data);
}

export function deleteScan(id: string): void {
  const data = getStorageData();
  data.scans = data.scans.filter((s) => s.id !== id);
  setStorageData(data);
}

export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(DRAFT_KEY);
}

export function replaceAllData(data: BodyScanData): void {
  setStorageData(data);
}

export function mergeData(incoming: BodyScanData): void {
  const existing = getStorageData();
  const existingIds = new Set(existing.scans.map((s) => s.id));
  for (const scan of incoming.scans) {
    if (!existingIds.has(scan.id)) {
      existing.scans.push(scan);
    }
  }
  setStorageData(existing);
}

export function getExportData(): BodyScanData {
  const data = getStorageData();
  return { ...data, exportedAt: new Date().toISOString() };
}

// Action plan persistence
export function saveActionPlan(scanId: string, markdown: string): void {
  const data = getStorageData();
  const scan = data.scans.find((s) => s.id === scanId);
  if (!scan) return;
  const plan: ActionPlan = { markdown, addedAt: new Date().toISOString() };
  scan.actionPlan = plan;
  setStorageData(data);
}

export function deleteActionPlan(scanId: string): void {
  const data = getStorageData();
  const scan = data.scans.find((s) => s.id === scanId);
  if (!scan) return;
  delete scan.actionPlan;
  setStorageData(data);
}

// Progress log persistence
export function addProgressEntry(scanId: string, text: string): void {
  const data = getStorageData();
  const scan = data.scans.find((s) => s.id === scanId);
  if (!scan?.actionPlan) return;
  const entry: ProgressEntry = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    text,
  };
  if (!scan.actionPlan.progressLog) {
    scan.actionPlan.progressLog = [];
  }
  scan.actionPlan.progressLog.push(entry);
  setStorageData(data);
}

export function deleteProgressEntry(scanId: string, entryId: string): void {
  const data = getStorageData();
  const scan = data.scans.find((s) => s.id === scanId);
  if (!scan?.actionPlan?.progressLog) return;
  scan.actionPlan.progressLog = scan.actionPlan.progressLog.filter(
    (e) => e.id !== entryId,
  );
  setStorageData(data);
}

// Insight persistence
export function loadInsights(): AiInsight[] {
  return getStorageData().insights ?? [];
}

export function saveInsight(insight: AiInsight): void {
  const data = getStorageData();
  if (!data.insights) data.insights = [];
  const idx = data.insights.findIndex((i) => i.id === insight.id);
  if (idx >= 0) {
    data.insights[idx] = insight;
  } else {
    data.insights.push(insight);
  }
  setStorageData(data);
}

export function getInsightsForScan(scanId: string): AiInsight[] {
  return loadInsights().filter((i) => i.scanId === scanId);
}

export function deleteInsight(id: string): void {
  const data = getStorageData();
  if (!data.insights) return;
  data.insights = data.insights.filter((i) => i.id !== id);
  setStorageData(data);
}

// Reminder persistence
export function loadReminders(): Reminder[] {
  return getStorageData().reminders ?? [];
}

export function saveReminder(reminder: Reminder): void {
  const data = getStorageData();
  if (!data.reminders) data.reminders = [];
  const idx = data.reminders.findIndex((r) => r.id === reminder.id);
  if (idx >= 0) {
    data.reminders[idx] = reminder;
  } else {
    data.reminders.push(reminder);
  }
  setStorageData(data);
}

export function dismissReminder(id: string): void {
  const data = getStorageData();
  if (!data.reminders) return;
  const reminder = data.reminders.find((r) => r.id === id);
  if (reminder) {
    reminder.dismissed = true;
    setStorageData(data);
  }
}

export function completeReminder(id: string): void {
  const data = getStorageData();
  if (!data.reminders) return;
  const reminder = data.reminders.find((r) => r.id === id);
  if (reminder) {
    reminder.completedAt = new Date().toISOString();
    reminder.dismissed = true;
    setStorageData(data);
  }
}

export function deleteReminder(id: string): void {
  const data = getStorageData();
  if (!data.reminders) return;
  data.reminders = data.reminders.filter((r) => r.id !== id);
  setStorageData(data);
}

// Draft persistence
export function saveDraft(scan: Partial<Scan>): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(scan));
}

export function loadDraft(): Partial<Scan> | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  localStorage.removeItem(DRAFT_KEY);
}
