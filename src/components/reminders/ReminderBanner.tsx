import { BODY_SYSTEMS } from '../../constants/bodySystems';
import type { Reminder } from '../../types';

interface ReminderBannerProps {
  reminders: Reminder[];
  onDismiss: (id: string) => void;
  onComplete: (id: string) => void;
}

export default function ReminderBanner({ reminders, onDismiss, onComplete }: ReminderBannerProps) {
  if (reminders.length === 0) return null;

  return (
    <div className="space-y-2 mb-4">
      {reminders.map((reminder) => {
        const sys = reminder.relatedSystemId
          ? BODY_SYSTEMS.find((s) => s.id === reminder.relatedSystemId)
          : null;

        return (
          <div
            key={reminder.id}
            className={`rounded-xl border p-3 ${
              reminder.type === 'appointment'
                ? 'border-blue-200 bg-blue-50'
                : reminder.type === 'follow-up'
                  ? 'border-amber-200 bg-amber-50'
                  : 'border-gray-200 bg-gray-50'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  {sys ? `${sys.icon} ` : ''}{reminder.title}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {reminder.type === 'appointment' ? 'Appointment' : reminder.type === 'follow-up' ? 'Follow up' : 'Reminder'}
                </p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  onClick={() => onComplete(reminder.id)}
                  className="rounded-md bg-white border border-gray-200 px-2 py-1 text-xs text-gray-600
                    active:bg-gray-50 transition-colors"
                >
                  Done
                </button>
                <button
                  onClick={() => onDismiss(reminder.id)}
                  className="rounded-md px-2 py-1 text-xs text-gray-400
                    active:bg-gray-100 transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
