import { NavLink } from 'react-router-dom';
import { useReminders } from '../../hooks/useReminders';

const tabs = [
  { to: '/', label: 'Home', icon: '\uD83C\uDFE0' },
  { to: '/scan', label: 'Scan', icon: '\uD83D\uDCCB' },
  { to: '/history', label: 'History', icon: '\uD83D\uDCC5' },
  { to: '/settings', label: 'Settings', icon: '\u2699\uFE0F' },
];

export default function BottomNav() {
  const { overdueReminders } = useReminders();
  const hasOverdue = overdueReminders.length > 0;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-[env(safe-area-inset-bottom)]">
      <div className="flex justify-around items-center h-14 max-w-lg mx-auto">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1 text-xs transition-colors relative ${
                isActive ? 'text-primary font-semibold' : 'text-gray-500'
              }`
            }
          >
            <span className="text-xl leading-none relative">
              {tab.icon}
              {tab.to === '/' && hasOverdue && (
                <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-red-500" />
              )}
            </span>
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
