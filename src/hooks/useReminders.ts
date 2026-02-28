import { useCallback, useMemo, useState } from 'react';
import { useScans } from './useScans';
import {
  loadReminders,
  dismissReminder as dismissInStorage,
  completeReminder as completeInStorage,
  saveReminder,
} from '../utils/storage';
import { generateAutoReminders } from '../utils/reminders';

export function useReminders() {
  const { scans } = useScans();
  const [, rerender] = useState(0);

  const allReminders = useMemo(() => {
    const stored = loadReminders();
    return generateAutoReminders(scans, stored);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scans, rerender]);

  const active = allReminders.filter((r) => !r.dismissed);
  const now = Date.now();

  const overdue = active.filter((r) => new Date(r.dueDate).getTime() <= now);
  const upcoming = active.filter((r) => {
    const due = new Date(r.dueDate).getTime();
    return due > now && due <= now + 7 * 24 * 60 * 60 * 1000;
  });

  const dismiss = useCallback((id: string) => {
    dismissInStorage(id);
    // For auto-generated reminders not in storage yet, save them dismissed
    const stored = loadReminders();
    if (!stored.find((r) => r.id === id)) {
      const auto = allReminders.find((r) => r.id === id);
      if (auto) {
        saveReminder({ ...auto, dismissed: true });
      }
    }
    rerender((n) => n + 1);
  }, [allReminders]);

  const complete = useCallback((id: string) => {
    const stored = loadReminders();
    if (!stored.find((r) => r.id === id)) {
      const auto = allReminders.find((r) => r.id === id);
      if (auto) {
        saveReminder({ ...auto, dismissed: true, completedAt: new Date().toISOString() });
      }
    } else {
      completeInStorage(id);
    }
    rerender((n) => n + 1);
  }, [allReminders]);

  return {
    reminders: active,
    overdueReminders: overdue,
    upcomingReminders: upcoming,
    dismiss,
    complete,
  };
}
