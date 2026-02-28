import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

export default function AppShell() {
  return (
    <div className="min-h-screen bg-surface">
      <main className="pb-20 pt-[env(safe-area-inset-top)] max-w-lg mx-auto px-4">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
