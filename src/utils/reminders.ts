import { BODY_SYSTEMS } from '../constants/bodySystems';
import type { Reminder, Scan } from '../types';
import { getSettings } from './settingsStorage';

export function isScanOverdue(lastScanDate: string, intervalDays: number): boolean {
  const last = new Date(lastScanDate).getTime();
  const now = Date.now();
  const daysSince = Math.floor((now - last) / (1000 * 60 * 60 * 24));
  return daysSince >= intervalDays;
}

export function daysSinceLastScan(lastScanDate: string): number {
  const last = new Date(lastScanDate).getTime();
  return Math.floor((Date.now() - last) / (1000 * 60 * 60 * 24));
}

export function generateAutoReminders(
  scans: Scan[],
  existingReminders: Reminder[],
): Reminder[] {
  const settings = getSettings();
  if (!settings.remindersEnabled) return existingReminders;

  const auto: Reminder[] = [];
  const existingIds = new Set(existingReminders.map((r) => r.id));

  // Sort scans newest first
  const sorted = [...scans].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  // 1. Scan due reminder
  if (sorted.length > 0) {
    const lastScan = sorted[0];
    if (isScanOverdue(lastScan.createdAt, settings.scanIntervalDays)) {
      const id = 'auto-scan-due';
      if (!existingIds.has(id)) {
        const dueDate = new Date(
          new Date(lastScan.createdAt).getTime() + settings.scanIntervalDays * 24 * 60 * 60 * 1000,
        ).toISOString();
        auto.push({
          id,
          type: 'scan-due',
          title: 'Time for a new body scan',
          dueDate,
          dismissed: false,
        });
      }
    }
  }

  // 2. Follow-up reminders for systems that need attention
  if (sorted.length > 0) {
    const lastScan = sorted[0];
    for (const obs of lastScan.observations) {
      if (obs.status === 'needs-attention' || obs.status === 'concern') {
        const id = `auto-followup-${obs.systemId}`;
        if (!existingIds.has(id)) {
          const sys = BODY_SYSTEMS.find((s) => s.id === obs.systemId);
          const dueDate = new Date(
            new Date(lastScan.createdAt).getTime() + 14 * 24 * 60 * 60 * 1000,
          ).toISOString();
          auto.push({
            id,
            type: 'follow-up',
            title: `Follow up on ${sys?.name ?? obs.systemId}`,
            dueDate,
            relatedScanId: lastScan.id,
            relatedSystemId: obs.systemId,
            dismissed: false,
          });
        }
      }
    }
  }

  // 3. Appointment reminders from action plan
  if (sorted.length > 0 && sorted[0].actionPlan) {
    const appointments = extractAppointmentsFromPlan(sorted[0].actionPlan.markdown);
    for (const appt of appointments) {
      const id = `auto-appt-${appt.specialist.toLowerCase().replace(/\s+/g, '-')}`;
      if (!existingIds.has(id)) {
        auto.push({
          id,
          type: 'appointment',
          title: `Book ${appt.specialist}: ${appt.reason}`,
          dueDate: appt.dueDate,
          relatedScanId: sorted[0].id,
          dismissed: false,
        });
      }
    }
  }

  return [...existingReminders, ...auto];
}

interface ExtractedAppointment {
  specialist: string;
  reason: string;
  dueDate: string;
}

export function extractAppointmentsFromPlan(markdown: string): ExtractedAppointment[] {
  const appointments: ExtractedAppointment[] = [];

  // Match markdown table rows: | Priority | Specialist | Reason | Timeframe |
  const tableRowRegex = /\|\s*(?:High|Medium|Low)\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|/gi;
  let match;

  while ((match = tableRowRegex.exec(markdown)) !== null) {
    const specialist = match[1].trim();
    const reason = match[2].trim();
    const timeframe = match[3].trim();

    // Parse timeframe into a date
    const dueDate = parseTimeframe(timeframe);

    appointments.push({ specialist, reason, dueDate });
  }

  return appointments;
}

function parseTimeframe(timeframe: string): string {
  const now = Date.now();
  const lower = timeframe.toLowerCase();

  // "within 2 weeks", "2 weeks from now", etc.
  const weeksMatch = lower.match(/(\d+)\s*weeks?/);
  if (weeksMatch) {
    return new Date(now + parseInt(weeksMatch[1]) * 7 * 24 * 60 * 60 * 1000).toISOString();
  }

  // "within 1 month", "1 month from now"
  const monthsMatch = lower.match(/(\d+)\s*months?/);
  if (monthsMatch) {
    return new Date(now + parseInt(monthsMatch[1]) * 30 * 24 * 60 * 60 * 1000).toISOString();
  }

  // Default: 2 weeks from now
  return new Date(now + 14 * 24 * 60 * 60 * 1000).toISOString();
}
