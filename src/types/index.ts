export interface BodySystemDefinition {
  id: string;
  name: string;
  icon: string;
  questions: string[];
}

export type ObservationStatus = 'good' | 'concern' | 'needs-attention';

export interface SystemObservation {
  systemId: string;
  notes: string;
  status?: ObservationStatus | null;
}

export interface ProgressEntry {
  id: string;
  createdAt: string;
  text: string;
}

export interface ActionPlan {
  markdown: string;
  addedAt: string;
  progressLog?: ProgressEntry[];
}

export interface Scan {
  id: string;
  createdAt: string;
  updatedAt: string;
  label?: string;
  observations: SystemObservation[];
  actionPlan?: ActionPlan;
}

// AI-generated insight attached to a scan
export interface AiInsight {
  id: string;
  scanId: string;
  generatedAt: string;
  type: 'scan-analysis' | 'trend-analysis';
  markdown: string;
  modelId?: string;
  inputScanIds: string[];
}

// Trend data computed locally (no AI needed)
export interface TrendSnapshot {
  systemId: string;
  statusHistory: Array<{
    scanId: string;
    scanDate: string;
    status: ObservationStatus | null;
    hasNotes: boolean;
  }>;
  direction: 'improving' | 'stable' | 'worsening' | 'new' | 'insufficient-data';
}

// Reminder
export interface Reminder {
  id: string;
  type: 'scan-due' | 'follow-up' | 'appointment';
  title: string;
  dueDate: string;
  relatedScanId?: string;
  relatedSystemId?: string;
  dismissed: boolean;
  completedAt?: string;
}

// App settings (stored separately from scan data)
export interface AppSettings {
  apiKey?: string;
  scanIntervalDays: number;
  remindersEnabled: boolean;
  lastNotificationCheck?: string;
}

export interface BodyScanData {
  version: 1 | 2;
  exportedAt?: string;
  scans: Scan[];
  insights?: AiInsight[];
  reminders?: Reminder[];
}
